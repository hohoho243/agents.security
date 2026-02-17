//! Decision gate — the final arbiter.
//! Takes risk scores and threat signals, produces a verdict:
//! ALLOW, BLOCK, or ESCALATE (ask the user).

use serde::{Serialize, Deserialize};

use crate::analysis::risk::{RiskScore, RiskLevel};
use crate::detection::engine::{ThreatSignal, ThreatCategory};

/// The firewall's decision about a request
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Decision {
    /// The verdict: allow, block, or ask the user
    pub verdict: Verdict,
    /// Human-readable explanation (shown in dashboard and approval cards)
    pub reasoning: String,
    /// Confidence in the decision (0-100)
    pub confidence: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum Verdict {
    /// Safe to proceed — no threats or risk below threshold
    Allow,
    /// Blocked — critical risk, auto-denied
    Block,
    /// Needs human confirmation — suspicious but not certain
    Escalate,
}

pub struct DecisionGate {
    auto_allow_threshold: u32,
    auto_block_threshold: u32,
    escalation_timeout_secs: u64,
}

impl DecisionGate {
    pub fn new(auto_allow_threshold: u32, auto_block_threshold: u32, escalation_timeout_secs: u64) -> Self {
        Self {
            auto_allow_threshold,
            auto_block_threshold,
            escalation_timeout_secs,
        }
    }

    /// Make a decision based on risk score and threats.
    /// This is the core firewall logic.
    pub fn decide(&self, risk: &RiskScore, threats: &[ThreatSignal]) -> Decision {
        // Rule 1: Critical sensitive content is always blocked
        // (seed phrases, private keys — things that should NEVER reach an AI)
        if has_critical_content(threats) {
            return Decision {
                verdict: Verdict::Block,
                reasoning: format_critical_reasoning(threats),
                confidence: 95,
            };
        }

        // Rule 2: Risk score below auto-allow threshold → allow
        if risk.score <= self.auto_allow_threshold && threats.is_empty() {
            return Decision {
                verdict: Verdict::Allow,
                reasoning: "Routine operation — no threats detected.".to_string(),
                confidence: 90,
            };
        }

        // Rule 3: Risk score above auto-block threshold → block
        if risk.score >= self.auto_block_threshold {
            return Decision {
                verdict: Verdict::Block,
                reasoning: format_block_reasoning(risk, threats),
                confidence: 85,
            };
        }

        // Rule 4: Everything in between → escalate to user
        Decision {
            verdict: Verdict::Escalate,
            reasoning: format_escalation_reasoning(risk, threats),
            confidence: 60,
        }
    }
}

/// Check if any threat represents content that should NEVER be exposed
fn has_critical_content(threats: &[ThreatSignal]) -> bool {
    threats.iter().any(|t| {
        t.severity >= 95 && matches!(
            t.category,
            ThreatCategory::SensitiveContent
        ) && (
            t.label.contains("seed phrase")
            || t.label.contains("Private key")
            || t.label.contains("Credit card")
            || t.label.contains("Social Security")
        )
    })
}

fn format_critical_reasoning(threats: &[ThreatSignal]) -> String {
    let labels: Vec<&str> = threats.iter()
        .filter(|t| t.severity >= 95)
        .map(|t| t.label.as_str())
        .collect();
    format!(
        "Auto-blocked: {} detected. This type of data must never be exposed to AI agents.",
        labels.join(", ")
    )
}

fn format_block_reasoning(risk: &RiskScore, threats: &[ThreatSignal]) -> String {
    let mut parts = vec![format!("Risk score: {}/100 ({})", risk.score, risk_level_label(&risk.level))];
    for threat in threats.iter().take(3) {
        parts.push(format!("- {}: {}", threat.label, threat.explanation));
    }
    parts.join("\n")
}

fn format_escalation_reasoning(risk: &RiskScore, threats: &[ThreatSignal]) -> String {
    let mut parts = vec![
        format!("Risk score: {}/100 — needs your review.", risk.score),
    ];
    for threat in threats {
        parts.push(format!("- {}", threat.explanation));
    }
    if threats.is_empty() {
        parts.push("This action has inherent risk and Agents.Security wants to confirm it with you.".to_string());
    }
    parts.join("\n")
}

fn risk_level_label(level: &RiskLevel) -> &'static str {
    match level {
        RiskLevel::Safe => "Safe",
        RiskLevel::Moderate => "Moderate",
        RiskLevel::High => "High",
        RiskLevel::Critical => "Critical",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn low_risk_auto_allows() {
        let gate = DecisionGate::new(30, 80, 300);
        let risk = RiskScore {
            score: 10,
            level: RiskLevel::Safe,
            factors: vec![],
        };
        let decision = gate.decide(&risk, &[]);
        assert_eq!(decision.verdict, Verdict::Allow);
    }

    #[test]
    fn high_risk_auto_blocks() {
        let gate = DecisionGate::new(30, 80, 300);
        let risk = RiskScore {
            score: 90,
            level: RiskLevel::Critical,
            factors: vec![],
        };
        let decision = gate.decide(&risk, &[]);
        assert_eq!(decision.verdict, Verdict::Block);
    }

    #[test]
    fn medium_risk_escalates() {
        let gate = DecisionGate::new(30, 80, 300);
        let risk = RiskScore {
            score: 55,
            level: RiskLevel::Moderate,
            factors: vec![],
        };
        let threats = vec![ThreatSignal {
            label: "Write operation".to_string(),
            category: ThreatCategory::DangerousAction,
            severity: 40,
            location: "tool_name".to_string(),
            explanation: "AI is trying to write a file".to_string(),
        }];
        let decision = gate.decide(&risk, &threats);
        assert_eq!(decision.verdict, Verdict::Escalate);
    }

    #[test]
    fn seed_phrase_always_blocked() {
        let gate = DecisionGate::new(30, 80, 300);
        let risk = RiskScore {
            score: 50, // Even moderate risk
            level: RiskLevel::Moderate,
            factors: vec![],
        };
        let threats = vec![ThreatSignal {
            label: "Crypto seed phrase".to_string(),
            category: ThreatCategory::SensitiveContent,
            severity: 100,
            location: "arguments".to_string(),
            explanation: "Seed phrase detected".to_string(),
        }];
        let decision = gate.decide(&risk, &threats);
        assert_eq!(decision.verdict, Verdict::Block);
    }
}
