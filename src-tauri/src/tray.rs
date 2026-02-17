//! System tray integration for Agents.Security.
//! Shows shield status icon and quick actions in the system tray.

use serde::{Serialize, Deserialize};

/// Shield status shown in the system tray
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ShieldStatus {
    /// All systems active, no pending threats
    Active,
    /// Approval requests pending
    Pending(u32),
    /// Threats detected / recently blocked
    Alert,
    /// Agents.Security is paused
    Paused,
}

impl ShieldStatus {
    pub fn tooltip(&self) -> String {
        match self {
            ShieldStatus::Active => "Agents.Security — Active & Protecting".to_string(),
            ShieldStatus::Pending(n) => format!("Agents.Security — {} approval(s) pending", n),
            ShieldStatus::Alert => "Agents.Security — Threat detected!".to_string(),
            ShieldStatus::Paused => "Agents.Security — Paused (not monitoring)".to_string(),
        }
    }
}
