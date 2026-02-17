//! MCP protocol message types.
//! Agents.Security doesn't implement a full MCP SDK — it intercepts raw JSON-RPC
//! messages and inspects them at the firewall level.

use serde::{Deserialize, Serialize};

/// A raw JSON-RPC message on the MCP transport
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct McpMessage {
    pub jsonrpc: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub id: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub method: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub params: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub result: Option<serde_json::Value>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<serde_json::Value>,
}

impl McpMessage {
    pub fn is_request(&self) -> bool {
        self.method.is_some() && self.id.is_some()
    }

    pub fn is_response(&self) -> bool {
        self.id.is_some() && (self.result.is_some() || self.error.is_some())
    }

    pub fn is_notification(&self) -> bool {
        self.method.is_some() && self.id.is_none()
    }

    pub fn is_tools_call(&self) -> bool {
        self.method.as_deref() == Some("tools/call")
    }

    pub fn is_tools_list(&self) -> bool {
        self.method.as_deref() == Some("tools/list")
    }

    /// Create a JSON-RPC error response for a blocked request
    pub fn blocked_error(id: serde_json::Value, reason: &str) -> Self {
        Self {
            jsonrpc: "2.0".to_string(),
            id: Some(id),
            method: None,
            params: None,
            result: None,
            error: Some(serde_json::json!({
                "code": -32001,
                "message": format!("Agents.Security: Request blocked — {}", reason)
            })),
        }
    }

    /// Create a JSON-RPC error response for a request pending approval
    pub fn pending_error(id: serde_json::Value) -> Self {
        Self {
            jsonrpc: "2.0".to_string(),
            id: Some(id),
            method: None,
            params: None,
            result: None,
            error: Some(serde_json::json!({
                "code": -32002,
                "message": "Agents.Security: Request awaiting user approval. Try again shortly."
            })),
        }
    }
}

/// Parsed MCP tool call request — extracted from raw JSON-RPC for analysis
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct McpRequest {
    /// JSON-RPC request ID
    pub id: serde_json::Value,
    /// The tool being called (e.g. "gmail_read_email", "fs_write_file")
    pub tool_name: String,
    /// The arguments passed to the tool
    pub arguments: serde_json::Value,
    /// Resource being accessed, if identifiable
    pub resource: Option<String>,
    /// Agent identifier, if known
    pub agent_id: Option<String>,
    /// Raw JSON for full inspection
    pub raw: serde_json::Value,
}

impl McpRequest {
    /// Try to parse a tools/call request from a raw MCP message
    pub fn from_message(msg: &McpMessage) -> Option<Self> {
        if !msg.is_tools_call() {
            return None;
        }

        let params = msg.params.as_ref()?;
        let tool_name = params.get("name")?.as_str()?.to_string();
        let arguments = params.get("arguments").cloned().unwrap_or(serde_json::Value::Null);

        let resource = extract_resource(&tool_name, &arguments);
        Some(Self {
            id: msg.id.clone()?,
            tool_name,
            arguments: arguments.clone(),
            resource,
            agent_id: None,
            raw: serde_json::to_value(msg).ok()?,
        })
    }
}

/// Parsed MCP tool call response — for content filtering before returning to agent
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct McpResponse {
    /// JSON-RPC request ID this responds to
    pub id: serde_json::Value,
    /// The tool that was called
    pub tool_name: String,
    /// Response content (may be modified by Agents.Security)
    pub content: Vec<ContentBlock>,
    /// Raw JSON for full inspection
    pub raw: serde_json::Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContentBlock {
    #[serde(rename = "type")]
    pub content_type: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
}

impl McpResponse {
    /// Try to parse a tool call response from a raw MCP message
    pub fn from_message(msg: &McpMessage, tool_name: &str) -> Option<Self> {
        if !msg.is_response() {
            return None;
        }

        let result = msg.result.as_ref()?;
        let content = result.get("content")
            .and_then(|c| serde_json::from_value::<Vec<ContentBlock>>(c.clone()).ok())
            .unwrap_or_default();

        Some(Self {
            id: msg.id.clone()?,
            tool_name: tool_name.to_string(),
            content,
            raw: serde_json::to_value(msg).ok()?,
        })
    }

    /// Reconstruct the raw JSON-RPC message after filtering
    pub fn to_message(&self) -> McpMessage {
        McpMessage {
            jsonrpc: "2.0".to_string(),
            id: Some(self.id.clone()),
            method: None,
            params: None,
            result: Some(serde_json::json!({
                "content": self.content,
            })),
            error: None,
        }
    }
}

/// Attempt to extract a human-readable resource identifier from tool arguments
fn extract_resource(tool_name: &str, arguments: &serde_json::Value) -> Option<String> {
    // Common patterns across MCP servers
    let keys = ["path", "file", "uri", "url", "email", "address", "repo", "channel", "query"];
    for key in keys {
        if let Some(val) = arguments.get(key).and_then(|v| v.as_str()) {
            return Some(val.to_string());
        }
    }

    // For unknown tools, use the tool name itself as the resource
    if tool_name.contains('_') {
        let parts: Vec<&str> = tool_name.splitn(2, '_').collect();
        return Some(parts[0].to_string());
    }

    None
}
