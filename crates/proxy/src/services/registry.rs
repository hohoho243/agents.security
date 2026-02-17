//! Service Registry — manages which services are available and how they're connected.
//!
//! Each service is either:
//! - Built-in: Agents.Security implements the tools directly
//! - Wrapped: A third-party MCP server runs sandboxed, with Agents.Security proxying

use anyhow::{Result, anyhow};
use serde::{Serialize, Deserialize};
use std::collections::HashMap;
use std::sync::Mutex;
use tracing::info;

/// A registered service
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Service {
    /// Unique service ID (e.g., "filesystem", "gmail", "github")
    pub id: String,
    /// Human-readable name
    pub display_name: String,
    /// How this service is connected
    pub connection: ConnectionType,
    /// What tools this service exposes
    pub tools: Vec<ToolDefinition>,
    /// Whether the service is active
    pub active: bool,
    /// Icon identifier for frontend
    pub icon: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ConnectionType {
    /// Built-in: Agents.Security implements the tools directly
    BuiltIn,
    /// Wrapped: Third-party MCP server as sandboxed child process
    Wrapped {
        command: String,
        args: Vec<String>,
        /// Whether to sandbox the child process
        sandboxed: bool,
    },
}

/// A tool exposed by a service (matches MCP tools/list format)
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ToolDefinition {
    pub name: String,
    pub description: String,
    /// JSON Schema for the tool's input
    pub input_schema: serde_json::Value,
}

/// The service registry
pub struct ServiceRegistry {
    services: Mutex<HashMap<String, Service>>,
}

impl ServiceRegistry {
    pub fn new() -> Self {
        let mut registry = Self {
            services: Mutex::new(HashMap::new()),
        };
        registry.register_defaults();
        registry
    }

    /// Register default built-in services
    fn register_defaults(&mut self) {
        // Filesystem (built-in)
        self.register(Service {
            id: "filesystem".to_string(),
            display_name: "File System".to_string(),
            connection: ConnectionType::BuiltIn,
            tools: vec![
                ToolDefinition {
                    name: "fs_read_file".to_string(),
                    description: "Read the contents of a file".to_string(),
                    input_schema: serde_json::json!({
                        "type": "object",
                        "properties": {
                            "path": { "type": "string", "description": "Absolute file path" }
                        },
                        "required": ["path"]
                    }),
                },
                ToolDefinition {
                    name: "fs_write_file".to_string(),
                    description: "Write content to a file".to_string(),
                    input_schema: serde_json::json!({
                        "type": "object",
                        "properties": {
                            "path": { "type": "string", "description": "Absolute file path" },
                            "content": { "type": "string", "description": "Content to write" }
                        },
                        "required": ["path", "content"]
                    }),
                },
                ToolDefinition {
                    name: "fs_list_directory".to_string(),
                    description: "List files in a directory".to_string(),
                    input_schema: serde_json::json!({
                        "type": "object",
                        "properties": {
                            "path": { "type": "string", "description": "Directory path" }
                        },
                        "required": ["path"]
                    }),
                },
                ToolDefinition {
                    name: "fs_delete_file".to_string(),
                    description: "Delete a file".to_string(),
                    input_schema: serde_json::json!({
                        "type": "object",
                        "properties": {
                            "path": { "type": "string", "description": "Absolute file path" }
                        },
                        "required": ["path"]
                    }),
                },
            ],
            active: true,
            icon: "file".to_string(),
        });
    }

    /// Register a service
    pub fn register(&self, service: Service) {
        info!(id = %service.id, name = %service.display_name, "Service registered");
        self.services.lock().unwrap().insert(service.id.clone(), service);
    }

    /// Register a wrapped (third-party) MCP server
    pub fn register_wrapped(
        &self,
        id: &str,
        display_name: &str,
        command: &str,
        args: &[String],
        sandboxed: bool,
    ) {
        let service = Service {
            id: id.to_string(),
            display_name: display_name.to_string(),
            connection: ConnectionType::Wrapped {
                command: command.to_string(),
                args: args.to_vec(),
                sandboxed,
            },
            tools: vec![], // Tools discovered dynamically via tools/list
            active: true,
            icon: "package".to_string(),
        };
        self.register(service);
    }

    /// Get a service by ID
    pub fn get(&self, id: &str) -> Option<Service> {
        self.services.lock().unwrap().get(id).cloned()
    }

    /// Find which service owns a given tool name
    pub fn find_service_for_tool(&self, tool_name: &str) -> Option<Service> {
        let services = self.services.lock().unwrap();

        // Check built-in services first (exact tool name match)
        for service in services.values() {
            for tool in &service.tools {
                if tool.name == tool_name {
                    return Some(service.clone());
                }
            }
        }

        // For wrapped services, infer from tool name prefix
        // e.g., "gmail_read_email" → service "gmail"
        let prefix = tool_name.split('_').next().unwrap_or("");
        services.get(prefix).cloned()
    }

    /// List all registered services
    pub fn list(&self) -> Vec<Service> {
        self.services.lock().unwrap().values().cloned().collect()
    }

    /// List all available tools across all services
    pub fn list_tools(&self) -> Vec<(String, ToolDefinition)> {
        let services = self.services.lock().unwrap();
        let mut tools = Vec::new();
        for service in services.values() {
            if service.active {
                for tool in &service.tools {
                    tools.push((service.id.clone(), tool.clone()));
                }
            }
        }
        tools
    }

    /// Deactivate a service
    pub fn deactivate(&self, id: &str) -> Result<()> {
        let mut services = self.services.lock().unwrap();
        let svc = services.get_mut(id).ok_or_else(|| anyhow!("Service not found"))?;
        svc.active = false;
        Ok(())
    }

    /// Remove a service
    pub fn remove(&self, id: &str) -> Option<Service> {
        self.services.lock().unwrap().remove(id)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_default_services() {
        let registry = ServiceRegistry::new();
        let services = registry.list();
        assert!(services.iter().any(|s| s.id == "filesystem"));
    }

    #[test]
    fn test_find_tool_service() {
        let registry = ServiceRegistry::new();
        let service = registry.find_service_for_tool("fs_read_file");
        assert!(service.is_some());
        assert_eq!(service.unwrap().id, "filesystem");
    }

    #[test]
    fn test_register_wrapped() {
        let registry = ServiceRegistry::new();
        registry.register_wrapped(
            "gmail",
            "Gmail",
            "uvx",
            &["mcp-gmail".to_string()],
            true,
        );
        let svc = registry.get("gmail");
        assert!(svc.is_some());
        assert_eq!(svc.unwrap().display_name, "Gmail");
    }
}
