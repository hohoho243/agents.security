//! Risk scoring engine.
//! Combines all threat signals into a single 0-100 risk score.

use serde::{Serialize, Deserialize};

use crate::detection::engine::ThreatSignal;
use crate::mcp::message::McpRequest;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RiskScore {
    /// Overall risk score 0-100
    pub score: u32,
    /// Risk level classification
    pub level: RiskLevel,
    /// Breakdown of contributing factors
    pub factors: Vec<RiskFactor>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum RiskLevel {
    /// 0-30: Routine, auto-allow
    Safe,
    /// 31-60: Notable, log and highlight
    Moderate,
    /// 61-80: Suspicious, escalate to user
    High,
    /// 81-100: Dangerous, auto-block
    Critical,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RiskFactor {
    pub name: String,
    pub contribution: u32,
    pub detail: String,
}

pub struct RiskScorer {
    sensitivity: u8,
}

impl RiskScorer {
    pub fn new(sensitivity: u8) -> Self {
        Self {
            sensitivity: sensitivity.clamp(1, 10),
        }
    }

    /// Score a request based on detected threats and request characteristics
    pub fn score(&self, request: &McpRequest, threats: &[ThreatSignal]) -> RiskScore {
        let mut factors = Vec::new();
        let mut total: u32 = 0;

        // Factor 1: Threat signals (dominant factor)
        if !threats.is_empty() {
            let max_severity = threats.iter().map(|t| t.severity).max().unwrap_or(0);
            let avg_severity: u32 = threats.iter().map(|t| t.severity).sum::<u32>()
                / threats.len() as u32;

            // Use max of (highest single threat, average * 1.2)
            let threat_score = max_severity.max((avg_severity as f64 * 1.2) as u32).min(100);

            factors.push(RiskFactor {
                name: "Threat signals".to_string(),
                contribution: threat_score,
                detail: format!("{} threats detected, max severity {}", threats.len(), max_severity),
            });
            total += threat_score;
        }

        // Factor 2: Tool action type base risk
        let action_risk = base_action_risk(&request.tool_name);
        if action_risk > 0 {
            factors.push(RiskFactor {
                name: "Action type".to_string(),
                contribution: action_risk,
                detail: format!("Tool '{}' has inherent risk level {}", request.tool_name, action_risk),
            });
            // Only add if no threat already covers this
            if threats.is_empty() {
                total += action_risk;
            }
        }

        // Factor 3: Argument complexity (more args = more surface area)
        let arg_size = serde_json::to_string(&request.arguments)
            .map(|s| s.len())
            .unwrap_or(0);
        if arg_size > 5000 {
            let complexity_risk = ((arg_size as f64 / 1000.0).ln() * 5.0) as u32;
            factors.push(RiskFactor {
                name: "Argument complexity".to_string(),
                contribution: complexity_risk,
                detail: format!("{} bytes of arguments", arg_size),
            });
            total += complexity_risk;
        }

        // Cap at 100
        let score = total.min(100);
        let level = classify_risk(score);

        RiskScore {
            score,
            level,
            factors,
        }
    }
}

/// Base risk level for a tool action type (before threat analysis)
fn base_action_risk(tool_name: &str) -> u32 {
    let lower = tool_name.to_lowercase();

    // Read-only operations are generally safe
    if lower.contains("read") || lower.contains("get") || lower.contains("list")
        || lower.contains("search") || lower.contains("fetch") || lower.contains("query")
    {
        return 5;
    }

    // Destructive operations
    if lower.contains("delete") || lower.contains("remove") || lower.contains("drop") {
        return 60;
    }

    // Outbound communication
    if lower.contains("send") || lower.contains("post") || lower.contains("publish") {
        return 50;
    }

    // Financial operations
    if lower.contains("transfer") || lower.contains("pay") || lower.contains("withdraw") {
        return 80;
    }

    // Code execution
    if lower.contains("execute") || lower.contains("exec") || lower.contains("eval") {
        return 70;
    }

    // Write operations
    if lower.contains("write") || lower.contains("create") || lower.contains("update") {
        return 25;
    }

    // Unknown operations get a moderate base
    15
}

fn classify_risk(score: u32) -> RiskLevel {
    match score {
        0..=30 => RiskLevel::Safe,
        31..=60 => RiskLevel::Moderate,
        61..=80 => RiskLevel::High,
        _ => RiskLevel::Critical,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::mcp::message::McpRequest;

    fn make_request(tool_name: &str) -> McpRequest {
        McpRequest {
            id: serde_json::Value::Number(1.into()),
            tool_name: tool_name.to_string(),
            arguments: serde_json::json!({}),
            resource: None,
            agent_id: None,
            raw: serde_json::Value::Null,
        }
    }

    #[test]
    fn safe_reads_score_low() {
        let scorer = RiskScorer::new(5);
        let req = make_request("gmail_list_emails");
        let score = scorer.score(&req, &[]);
        assert!(score.score <= 30);
        assert_eq!(score.level, RiskLevel::Safe);
    }

    #[test]
    fn deletes_score_high() {
        let scorer = RiskScorer::new(5);
        let req = make_request("fs_delete_file");
        let score = scorer.score(&req, &[]);
        assert!(score.score >= 50);
    }

    #[test]
    fn threats_dominate_scoring() {
        let scorer = RiskScorer::new(5);
        let req = make_request("gmail_read_email");
        let threats = vec![
            ThreatSignal {
                label: "OTP detected".to_string(),
                category: crate::detection::engine::ThreatCategory::SensitiveContent,
                severity: 90,
                location: "response".to_string(),
                explanation: "Found OTP code".to_string(),
            },
        ];
        let score = scorer.score(&req, &threats);
        assert!(score.score >= 80);
    }
}
