//! Layer 2: Network-Level Blocking
//!
//! Generates and applies OS firewall rules that prevent AI agent processes
//! from making direct outbound API calls. Only the Agents.Security process is allowed
//! to reach external service endpoints.
//!
//! Linux: iptables/nftables (owner match)
//! macOS: pf (packet filter) + Network Extension
//! Windows: Windows Filtering Platform (WFP)

use anyhow::Result;
use serde::{Serialize, Deserialize};
use tracing::{info, warn};
use std::process::Command;

/// A network blocking rule
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NetworkRule {
    /// Rule identifier
    pub id: String,
    /// Process or user to restrict
    pub target: BlockTarget,
    /// What to block
    pub block_type: BlockType,
    /// Whether the rule is currently active
    pub active: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum BlockTarget {
    /// Block by process UID (Linux)
    Uid(u32),
    /// Block by process name
    ProcessName(String),
    /// Block by executable path
    ExePath(String),
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum BlockType {
    /// Block all outbound HTTPS (port 443)
    AllHttps,
    /// Block specific destination hosts
    Hosts(Vec<String>),
    /// Block specific destination ports
    Ports(Vec<u16>),
}

/// Check if we have capability to set network rules
pub fn check_capability() -> bool {
    if cfg!(target_os = "linux") {
        // Check if iptables is available and we have CAP_NET_ADMIN
        Command::new("iptables")
            .arg("-L")
            .arg("-n")
            .output()
            .map(|o| o.status.success())
            .unwrap_or(false)
    } else if cfg!(target_os = "macos") {
        // Check if pfctl is available
        Command::new("pfctl")
            .arg("-s")
            .arg("info")
            .output()
            .map(|o| o.status.success())
            .unwrap_or(false)
    } else {
        false
    }
}

/// Generate firewall rules to block an agent process from direct API access
pub fn generate_rules(target: &BlockTarget, services: &[String]) -> Vec<String> {
    if cfg!(target_os = "linux") {
        generate_linux_rules(target, services)
    } else if cfg!(target_os = "macos") {
        generate_macos_rules(target, services)
    } else {
        warn!("Network blocking not implemented for this platform");
        vec![]
    }
}

fn generate_linux_rules(target: &BlockTarget, _services: &[String]) -> Vec<String> {
    let mut rules = Vec::new();

    let owner_match = match target {
        BlockTarget::Uid(uid) => format!("-m owner --uid-owner {}", uid),
        BlockTarget::ProcessName(name) => {
            // iptables doesn't match by process name directly,
            // we'd need to resolve to UID
            warn!(process = name, "Process name matching requires UID resolution on Linux");
            return rules;
        }
        BlockTarget::ExePath(_) => {
            warn!("Executable path matching requires cgroup-based filtering on Linux");
            return rules;
        }
    };

    // Block all outbound HTTPS from this user/process
    rules.push(format!(
        "iptables -A OUTPUT {} -p tcp --dport 443 -j REJECT --reject-with tcp-reset",
        owner_match
    ));
    // Block HTTP too
    rules.push(format!(
        "iptables -A OUTPUT {} -p tcp --dport 80 -j REJECT --reject-with tcp-reset",
        owner_match
    ));
    // Allow loopback (agent can still talk to Agents.Security locally)
    rules.push(format!(
        "iptables -I OUTPUT {} -o lo -j ACCEPT",
        owner_match
    ));

    rules
}

fn generate_macos_rules(target: &BlockTarget, _services: &[String]) -> Vec<String> {
    let mut rules = Vec::new();

    match target {
        BlockTarget::Uid(uid) => {
            // pf on macOS supports user-based filtering
            rules.push(format!(
                "block out quick proto tcp from any to any port {{80, 443}} user {}",
                uid
            ));
            // Allow loopback
            rules.push(format!(
                "pass out quick on lo0 proto tcp from any to any user {}",
                uid
            ));
        }
        BlockTarget::ProcessName(name) => {
            warn!(process = name, "pf doesn't support process name matching — use UID");
        }
        BlockTarget::ExePath(path) => {
            // macOS Application Firewall can block by path
            rules.push(format!(
                "/usr/libexec/ApplicationFirewall/socketfilterfw --add {} --blockapp {}",
                path, path
            ));
        }
    }

    rules
}

/// Apply firewall rules (requires elevated privileges)
pub fn apply_rules(rules: &[String]) -> Result<Vec<RuleResult>> {
    let mut results = Vec::new();

    for rule in rules {
        let parts: Vec<&str> = rule.split_whitespace().collect();
        if parts.is_empty() {
            continue;
        }

        let output = Command::new(parts[0])
            .args(&parts[1..])
            .output();

        match output {
            Ok(o) if o.status.success() => {
                info!(rule = rule, "Network rule applied");
                results.push(RuleResult {
                    rule: rule.clone(),
                    success: true,
                    error: None,
                });
            }
            Ok(o) => {
                let err = String::from_utf8_lossy(&o.stderr).to_string();
                warn!(rule = rule, error = %err, "Failed to apply network rule");
                results.push(RuleResult {
                    rule: rule.clone(),
                    success: false,
                    error: Some(err),
                });
            }
            Err(e) => {
                results.push(RuleResult {
                    rule: rule.clone(),
                    success: false,
                    error: Some(e.to_string()),
                });
            }
        }
    }

    Ok(results)
}

/// Remove firewall rules (cleanup on exit)
pub fn remove_rules(rules: &[String]) -> Result<()> {
    for rule in rules {
        // Replace -A (append) with -D (delete) for iptables
        let delete_rule = rule.replace("iptables -A", "iptables -D")
            .replace("iptables -I", "iptables -D");

        let parts: Vec<&str> = delete_rule.split_whitespace().collect();
        if parts.is_empty() {
            continue;
        }

        let _ = Command::new(parts[0])
            .args(&parts[1..])
            .output();
    }
    info!("Network rules cleaned up");
    Ok(())
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RuleResult {
    pub rule: String,
    pub success: bool,
    pub error: Option<String>,
}
