//! Three-layer enforcement to prevent AI agents from bypassing Agents.Security.
//!
//! Layer 1: Credential Gatekeeper — Agents.Security owns all tokens, agents can't access services directly
//! Layer 2: Network Blocking — OS firewall rules block agent processes from outbound API calls
//! Layer 3: Process Sandbox — MCP servers run sandboxed, can't access network or keychain

pub mod credentials;
pub mod network;
pub mod sandbox;

use anyhow::Result;
use serde::{Serialize, Deserialize};
use tracing::{info, warn};

/// Overall enforcement status
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct EnforcementStatus {
    pub credential_gatekeeper: LayerStatus,
    pub network_blocking: LayerStatus,
    pub process_sandbox: LayerStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LayerStatus {
    pub enabled: bool,
    pub active: bool,
    pub details: String,
}

/// Initialize all three enforcement layers
pub fn init_enforcement() -> Result<EnforcementStatus> {
    info!("Initializing three-layer enforcement");

    // Layer 1: Credential gatekeeper (always available)
    let cred_status = LayerStatus {
        enabled: true,
        active: true,
        details: "Credential gatekeeper active — tokens stored in OS keychain".to_string(),
    };
    info!("Layer 1 (Credentials): active");

    // Layer 2: Network blocking (requires root/admin)
    let net_status = match network::check_capability() {
        true => {
            info!("Layer 2 (Network): capable, rules can be applied");
            LayerStatus {
                enabled: true,
                active: false, // Applied per-agent when they connect
                details: "Network firewall available — will block agent direct API access".to_string(),
            }
        }
        false => {
            warn!("Layer 2 (Network): insufficient privileges — run with sudo for full enforcement");
            LayerStatus {
                enabled: false,
                active: false,
                details: "Network blocking unavailable — requires elevated privileges".to_string(),
            }
        }
    };

    // Layer 3: Process sandbox (platform-dependent)
    let sandbox_status = match sandbox::check_capability() {
        true => {
            info!("Layer 3 (Sandbox): available");
            LayerStatus {
                enabled: true,
                active: false, // Applied per MCP server process
                details: "Process sandboxing available".to_string(),
            }
        }
        false => {
            warn!("Layer 3 (Sandbox): not available on this platform");
            LayerStatus {
                enabled: false,
                active: false,
                details: "Process sandboxing unavailable on this platform".to_string(),
            }
        }
    };

    Ok(EnforcementStatus {
        credential_gatekeeper: cred_status,
        network_blocking: net_status,
        process_sandbox: sandbox_status,
    })
}
