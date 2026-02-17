//! Agents.Security Notification Bridge — out-of-band user confirmation.
//!
//! Sends approval requests via channels NOT controlled by the AI agent
//! (Telegram, Slack, WhatsApp). Includes anti-circular-dependency detection
//! and cryptographic anti-replay tokens.

use anyhow::{Result, anyhow};
use chrono::{DateTime, Utc};
use serde::{Serialize, Deserialize};
use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;
use tracing::{info, warn, error};
use uuid::Uuid;

/// An approval request sent to the user
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApprovalRequest {
    /// Unique request ID
    pub id: String,
    /// Single-use cryptographic token for this approval
    pub token: String,
    /// What the AI agent is trying to do
    pub action: String,
    /// Which tool is being called
    pub tool_name: String,
    /// Target resource (if known)
    pub resource: Option<String>,
    /// Risk score 0-100
    pub risk_score: u32,
    /// Why Agents.Security flagged this
    pub reasoning: String,
    /// Detected threats (human-readable)
    pub threats: Vec<String>,
    /// Agent that made the request
    pub agent_id: String,
    /// When this request expires
    pub expires_at: DateTime<Utc>,
    /// Current status
    pub status: ApprovalStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum ApprovalStatus {
    Pending,
    Approved,
    ApprovedRemember,
    Denied,
    Expired,
}

/// User's response to an approval request
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApprovalResponse {
    pub request_id: String,
    pub token: String,
    pub decision: ApprovalDecision,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum ApprovalDecision {
    /// Block this one request
    Deny,
    /// Allow this one request
    AllowOnce,
    /// Allow and remember (create a learned rule)
    AllowAlways,
}

/// Configuration for notification channels
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NotifierConfig {
    /// Primary notification channel
    pub primary: ChannelConfig,
    /// Fallback channels (tried in order if primary fails)
    pub fallback: Vec<ChannelConfig>,
    /// Default timeout for approval requests (seconds)
    pub default_timeout_secs: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ChannelConfig {
    Telegram {
        bot_token: String,
        chat_id: String,
    },
    Slack {
        webhook_url: String,
        channel: String,
    },
    Webhook {
        url: String,
        secret: Option<String>,
    },
    InApp, // Dashboard-only (no external notification)
}

/// Trait for notification channel implementations
#[async_trait::async_trait]
pub trait NotificationChannel: Send + Sync {
    async fn send_approval_request(&self, request: &ApprovalRequest) -> Result<()>;
    fn channel_name(&self) -> &str;
}

/// In-app notification channel (sends to dashboard via event stream)
pub struct InAppChannel {
    event_tx: flume::Sender<ApprovalRequest>,
}

impl InAppChannel {
    pub fn new(event_tx: flume::Sender<ApprovalRequest>) -> Self {
        Self { event_tx }
    }
}

#[async_trait::async_trait]
impl NotificationChannel for InAppChannel {
    async fn send_approval_request(&self, request: &ApprovalRequest) -> Result<()> {
        self.event_tx.send(request.clone())
            .map_err(|e| anyhow!("Failed to send in-app notification: {}", e))?;
        Ok(())
    }

    fn channel_name(&self) -> &str {
        "in-app"
    }
}

/// The notification bridge manages sending approval requests and tracking responses
pub struct NotificationBridge {
    /// Active approval requests
    pending: Arc<Mutex<HashMap<String, ApprovalRequest>>>,
    /// Used tokens (anti-replay)
    used_tokens: Arc<Mutex<Vec<String>>>,
    /// Notification channels
    channels: Vec<Box<dyn NotificationChannel>>,
    /// Default timeout
    default_timeout_secs: u64,
    /// Channel for approval responses
    response_tx: flume::Sender<ApprovalResponse>,
    pub response_rx: flume::Receiver<ApprovalResponse>,
}

impl NotificationBridge {
    pub fn new(default_timeout_secs: u64) -> Self {
        let (response_tx, response_rx) = flume::unbounded();
        Self {
            pending: Arc::new(Mutex::new(HashMap::new())),
            used_tokens: Arc::new(Mutex::new(Vec::new())),
            channels: Vec::new(),
            default_timeout_secs,
            response_tx,
            response_rx,
        }
    }

    /// Add a notification channel
    pub fn add_channel(&mut self, channel: Box<dyn NotificationChannel>) {
        self.channels.push(channel);
    }

    /// Send an approval request to the user
    pub async fn request_approval(
        &self,
        tool_name: &str,
        resource: Option<&str>,
        risk_score: u32,
        reasoning: &str,
        threats: &[String],
        agent_id: &str,
    ) -> Result<String> {
        // Anti-circular-dependency: don't use a channel controlled by the service
        // being accessed (e.g., don't use Gmail to confirm Gmail access)
        let tool_lower = tool_name.to_lowercase();
        let channels_to_use: Vec<usize> = self.channels.iter().enumerate()
            .filter(|(_, ch)| !is_circular_dependency(&tool_lower, ch.channel_name()))
            .map(|(i, _)| i)
            .collect();

        if channels_to_use.is_empty() {
            warn!("No non-circular notification channels available");
            return Err(anyhow!("Cannot send notification — all channels would create circular dependency"));
        }

        let id = Uuid::new_v4().to_string();
        let token = Uuid::new_v4().to_string();
        let expires_at = Utc::now() + chrono::Duration::seconds(self.default_timeout_secs as i64);

        let request = ApprovalRequest {
            id: id.clone(),
            token: token.clone(),
            action: format!("Call tool '{}'", tool_name),
            tool_name: tool_name.to_string(),
            resource: resource.map(|s| s.to_string()),
            risk_score,
            reasoning: reasoning.to_string(),
            threats: threats.to_vec(),
            agent_id: agent_id.to_string(),
            expires_at,
            status: ApprovalStatus::Pending,
        };

        // Store pending request
        self.pending.lock().await.insert(id.clone(), request.clone());

        // Try to send via channels (primary first, then fallback)
        let mut sent = false;
        for &idx in &channels_to_use {
            match self.channels[idx].send_approval_request(&request).await {
                Ok(()) => {
                    info!(channel = self.channels[idx].channel_name(), request_id = %id, "Approval request sent");
                    sent = true;
                    break;
                }
                Err(e) => {
                    error!(channel = self.channels[idx].channel_name(), error = %e, "Failed to send notification, trying fallback");
                }
            }
        }

        if !sent {
            warn!(request_id = %id, "Failed to send via any channel — request will appear in dashboard only");
        }

        Ok(id)
    }

    /// Process a user's approval response
    pub async fn handle_response(&self, response: ApprovalResponse) -> Result<ApprovalStatus> {
        // Anti-replay: check if token was already used
        {
            let mut used = self.used_tokens.lock().await;
            if used.contains(&response.token) {
                return Err(anyhow!("Token already used (anti-replay)"));
            }
            used.push(response.token.clone());
        }

        // Find and update the pending request
        let mut pending = self.pending.lock().await;
        if let Some(request) = pending.get_mut(&response.request_id) {
            // Check token matches
            if request.token != response.token {
                return Err(anyhow!("Invalid token"));
            }

            // Check not expired
            if Utc::now() > request.expires_at {
                request.status = ApprovalStatus::Expired;
                return Ok(ApprovalStatus::Expired);
            }

            let status = match response.decision {
                ApprovalDecision::Deny => ApprovalStatus::Denied,
                ApprovalDecision::AllowOnce => ApprovalStatus::Approved,
                ApprovalDecision::AllowAlways => ApprovalStatus::ApprovedRemember,
            };

            request.status = status.clone();
            let _ = self.response_tx.send(response);

            Ok(status)
        } else {
            Err(anyhow!("Unknown request ID"))
        }
    }

    /// Get all pending approval requests (for dashboard)
    pub async fn get_pending(&self) -> Vec<ApprovalRequest> {
        self.pending.lock().await.values()
            .filter(|r| r.status == ApprovalStatus::Pending)
            .cloned()
            .collect()
    }

    /// Expire timed-out requests
    pub async fn expire_pending(&self) -> Vec<String> {
        let now = Utc::now();
        let mut pending = self.pending.lock().await;
        let mut expired = Vec::new();

        for (id, req) in pending.iter_mut() {
            if req.status == ApprovalStatus::Pending && now > req.expires_at {
                req.status = ApprovalStatus::Expired;
                expired.push(id.clone());
            }
        }

        expired
    }
}

/// Check if sending a notification via this channel would create a circular dependency
fn is_circular_dependency(tool_name: &str, channel_name: &str) -> bool {
    // Don't use Gmail to confirm Gmail access, Slack for Slack, etc.
    let conflicts = [
        ("gmail", "gmail"),
        ("slack", "slack"),
        ("telegram", "telegram"),
        ("whatsapp", "whatsapp"),
        ("email", "gmail"),
        ("email", "email"),
    ];

    for (tool_pattern, channel_pattern) in conflicts {
        if tool_name.contains(tool_pattern) && channel_name.contains(channel_pattern) {
            return true;
        }
    }

    false
}

// We need async_trait since we use async fn in trait
// For now, define it inline to avoid external dependency
mod async_trait_impl {
    // The async_trait macro is used above via the async_trait crate
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_circular_dependency_detection() {
        assert!(is_circular_dependency("gmail_read_email", "gmail"));
        assert!(is_circular_dependency("slack_send_message", "slack"));
        assert!(!is_circular_dependency("gmail_read_email", "telegram"));
        assert!(!is_circular_dependency("fs_read_file", "gmail"));
    }
}
