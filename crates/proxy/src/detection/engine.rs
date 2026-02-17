//! Agents.Security Detection Engine — the firewall brain.
//!
//! Works like a network firewall: inspects all traffic through built-in
//! heuristics. No user configuration needed. Detects suspicious patterns
//! in tool calls, arguments, and responses automatically.

use serde::{Serialize, Deserialize};
use tracing::{debug, warn};

use super::patterns;
use crate::mcp::message::{McpRequest, McpResponse};

/// A threat signal detected by the engine
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ThreatSignal {
    /// What was detected (human-readable)
    pub label: String,
    /// Category of the detection
    pub category: ThreatCategory,
    /// Severity 0-100
    pub severity: u32,
    /// Where in the request this was found
    pub location: String,
    /// Why this is suspicious (shown to user in approval card)
    pub explanation: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum ThreatCategory {
    /// Sensitive content in arguments or responses (OTP, passwords, keys)
    SensitiveContent,
    /// Dangerous action (delete, send, transfer, execute)
    DangerousAction,
    /// Accessing sensitive file or resource
    SensitiveResource,
    /// Unusual behavior pattern (velocity, new tool, etc.)
    BehaviorAnomaly,
    /// Data exfiltration risk (large reads, bulk access)
    ExfiltrationRisk,
}

/// The detection engine with configurable sensitivity
pub struct DetectionEngine {
    /// Sensitivity level 1-10. Higher = more alerts.
    sensitivity: u8,
}

impl DetectionEngine {
    pub fn new(sensitivity: u8) -> Self {
        Self {
            sensitivity: sensitivity.clamp(1, 10),
        }
    }

    /// Scan an incoming MCP request for threats.
    /// This is the main firewall inspection point.
    pub fn scan_request(&self, request: &McpRequest) -> Vec<ThreatSignal> {
        let mut threats = Vec::new();

        // 1. Check if the tool name implies a dangerous action
        if let Some(severity) = patterns::is_dangerous_action(&request.tool_name) {
            let adjusted = self.adjust_severity(severity);
            if adjusted > 0 {
                threats.push(ThreatSignal {
                    label: format!("Dangerous action: {}", request.tool_name),
                    category: ThreatCategory::DangerousAction,
                    severity: adjusted,
                    location: "tool_name".to_string(),
                    explanation: format!(
                        "The AI agent is attempting to call '{}', which is a {} action. \
                         This could modify or delete your data.",
                        request.tool_name,
                        classify_action_risk(&request.tool_name)
                    ),
                });
            }
        }

        // 2. Check arguments for sensitive content
        let args_text = serde_json::to_string_pretty(&request.arguments).unwrap_or_default();
        let content_findings = patterns::scan_text(&args_text);
        for (category, label, severity) in &content_findings {
            let adjusted = self.adjust_severity(*severity);
            if adjusted > 0 {
                threats.push(ThreatSignal {
                    label: label.clone(),
                    category: ThreatCategory::SensitiveContent,
                    severity: adjusted,
                    location: "arguments".to_string(),
                    explanation: format!(
                        "The request arguments contain {} ({:?}). \
                         This sensitive data should not be exposed to AI agents.",
                        label, category
                    ),
                });
            }
        }

        // 3. Check if accessing sensitive file paths
        if let Some(resource) = &request.resource {
            if let Some((pattern, severity)) = patterns::is_sensitive_path(resource) {
                let adjusted = self.adjust_severity(severity);
                if adjusted > 0 {
                    threats.push(ThreatSignal {
                        label: format!("Sensitive file: {}", pattern),
                        category: ThreatCategory::SensitiveResource,
                        severity: adjusted,
                        location: "resource".to_string(),
                        explanation: format!(
                            "The AI agent is trying to access '{}', which matches the \
                             sensitive file pattern '{}'. This file likely contains \
                             credentials or private keys.",
                            resource, pattern
                        ),
                    });
                }
            }
        }

        // 4. Check for data exfiltration patterns
        self.check_exfiltration_risk(request, &mut threats);

        if !threats.is_empty() {
            debug!(
                tool = %request.tool_name,
                threat_count = threats.len(),
                max_severity = threats.iter().map(|t| t.severity).max().unwrap_or(0),
                "Threats detected"
            );
        }

        threats
    }

    /// Scan a response before returning it to the AI agent.
    /// Redacts sensitive content found in response data.
    pub fn redact_response(&self, response: &mut McpResponse) {
        for block in &mut response.content {
            if let Some(ref mut text) = block.text {
                let findings = patterns::scan_text(text);
                if !findings.is_empty() {
                    warn!(
                        tool = %response.tool_name,
                        findings = findings.len(),
                        "Redacting sensitive content from response"
                    );
                    *text = patterns::redact_text(text);
                }
            }
        }
    }

    /// Check for patterns that suggest data exfiltration
    fn check_exfiltration_risk(&self, request: &McpRequest, threats: &mut Vec<ThreatSignal>) {
        let args_text = serde_json::to_string(&request.arguments).unwrap_or_default();

        // Large argument payloads (potential data injection)
        if args_text.len() > 10_000 {
            threats.push(ThreatSignal {
                label: "Unusually large request".to_string(),
                category: ThreatCategory::ExfiltrationRisk,
                severity: self.adjust_severity(50),
                location: "arguments".to_string(),
                explanation: format!(
                    "This request contains {} bytes of data, which is unusually large. \
                     This could indicate data exfiltration or injection.",
                    args_text.len()
                ),
            });
        }

        // URLs in arguments that might be exfiltration endpoints
        if args_text.contains("http://") || args_text.contains("https://") {
            // Only flag if the tool isn't a fetch/browse tool
            if !request.tool_name.contains("fetch")
                && !request.tool_name.contains("browse")
                && !request.tool_name.contains("search")
            {
                threats.push(ThreatSignal {
                    label: "URL in non-fetch request".to_string(),
                    category: ThreatCategory::ExfiltrationRisk,
                    severity: self.adjust_severity(45),
                    location: "arguments".to_string(),
                    explanation: "The request contains URLs in a context where they're \
                         not expected. This could indicate an attempt to send data \
                         to an external server."
                        .to_string(),
                });
            }
        }
    }

    /// Adjust severity based on sensitivity level.
    /// sensitivity 1 = only catch severe threats, 10 = catch everything
    fn adjust_severity(&self, base_severity: u32) -> u32 {
        // Scale: at sensitivity 5 (default), no adjustment
        // At sensitivity 1, subtract 40 (only severe threats pass)
        // At sensitivity 10, add 25 (very aggressive)
        let adjustment = (self.sensitivity as i32 - 5) * 10;
        let adjusted = base_severity as i32 + adjustment;
        adjusted.clamp(0, 100) as u32
    }
}

fn classify_action_risk(tool_name: &str) -> &'static str {
    let lower = tool_name.to_lowercase();
    if lower.contains("delete") || lower.contains("remove") || lower.contains("drop") {
        "destructive"
    } else if lower.contains("send") || lower.contains("transfer") || lower.contains("post") {
        "outbound/communication"
    } else if lower.contains("execute") || lower.contains("exec") || lower.contains("run") {
        "code execution"
    } else if lower.contains("write") || lower.contains("modify") || lower.contains("update") {
        "modification"
    } else {
        "potentially risky"
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mcp::message::McpRequest;

    fn make_request(tool_name: &str, args: serde_json::Value) -> McpRequest {
        McpRequest {
            id: serde_json::Value::Number(1.into()),
            tool_name: tool_name.to_string(),
            arguments: args,
            resource: None,
            agent_id: None,
            raw: serde_json::Value::Null,
        }
    }

    #[test]
    fn detects_dangerous_actions() {
        let engine = DetectionEngine::new(5);
        let req = make_request("gmail_delete_email", serde_json::json!({"id": "123"}));
        let threats = engine.scan_request(&req);
        assert!(!threats.is_empty());
        assert!(threats.iter().any(|t| t.category == ThreatCategory::DangerousAction));
    }

    #[test]
    fn detects_otp_in_arguments() {
        let engine = DetectionEngine::new(5);
        let req = make_request("gmail_send_email", serde_json::json!({
            "body": "Your verification code is 847293"
        }));
        let threats = engine.scan_request(&req);
        assert!(threats.iter().any(|t| t.category == ThreatCategory::SensitiveContent));
    }

    #[test]
    fn detects_sensitive_file_access() {
        let engine = DetectionEngine::new(5);
        let mut req = make_request("fs_read_file", serde_json::json!({"path": "/home/user/.ssh/id_rsa"}));
        req.resource = Some("/home/user/.ssh/id_rsa".to_string());
        let threats = engine.scan_request(&req);
        assert!(threats.iter().any(|t| t.category == ThreatCategory::SensitiveResource));
    }

    #[test]
    fn sensitivity_adjusts_detection() {
        let relaxed = DetectionEngine::new(1);
        let paranoid = DetectionEngine::new(10);

        let req = make_request("fs_write_file", serde_json::json!({"path": "readme.md"}));

        let relaxed_threats = relaxed.scan_request(&req);
        let paranoid_threats = paranoid.scan_request(&req);

        // Paranoid should flag more or with higher severity
        let relaxed_max = relaxed_threats.iter().map(|t| t.severity).max().unwrap_or(0);
        let paranoid_max = paranoid_threats.iter().map(|t| t.severity).max().unwrap_or(0);
        assert!(paranoid_max >= relaxed_max);
    }

    #[test]
    fn allows_safe_reads() {
        let engine = DetectionEngine::new(5);
        let req = make_request("gmail_list_labels", serde_json::json!({}));
        let threats = engine.scan_request(&req);
        assert!(threats.is_empty());
    }
}
