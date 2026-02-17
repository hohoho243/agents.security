//! MCP message interceptor — tracks state, manages pending requests,
//! and handles the lifecycle of escalated requests.

use std::collections::HashMap;
use std::sync::Arc;
use tokio::sync::Mutex;
use chrono::{DateTime, Utc};
use serde::{Serialize, Deserialize};
use uuid::Uuid;

use crate::decision::Verdict;

/// Tracks intercepted requests and their states
#[derive(Debug)]
pub struct Interceptor {
    /// Requests currently awaiting user approval
    pending_approvals: Arc<Mutex<HashMap<String, PendingRequest>>>,
    /// Learned decisions (user said "always allow/block" for this pattern)
    learned_rules: Arc<Mutex<Vec<LearnedRule>>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PendingRequest {
    pub id: String,
    pub tool_name: String,
    pub arguments: serde_json::Value,
    pub resource: Option<String>,
    pub agent_id: Option<String>,
    pub risk_score: u32,
    pub threats: Vec<String>,
    pub reasoning: String,
    pub created_at: DateTime<Utc>,
    pub timeout_at: DateTime<Utc>,
    pub status: PendingStatus,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub enum PendingStatus {
    AwaitingUser,
    Approved,
    Denied,
    TimedOut,
}

/// A rule learned from user decisions ("always allow/block this")
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LearnedRule {
    pub id: String,
    pub tool_pattern: String,
    pub resource_pattern: Option<String>,
    pub verdict: Verdict,
    pub created_at: DateTime<Utc>,
    pub created_from: String, // ID of the request that spawned this rule
    pub hit_count: u64,
}

impl Interceptor {
    pub fn new() -> Self {
        Self {
            pending_approvals: Arc::new(Mutex::new(HashMap::new())),
            learned_rules: Arc::new(Mutex::new(Vec::new())),
        }
    }

    /// Check if a learned rule matches this request.
    /// Returns the verdict if a rule matches, None if no rule applies.
    pub async fn check_learned_rules(&self, tool_name: &str, resource: Option<&str>) -> Option<Verdict> {
        let mut rules = self.learned_rules.lock().await;
        for rule in rules.iter_mut() {
            if tool_name.contains(&rule.tool_pattern) {
                if let Some(ref res_pattern) = rule.resource_pattern {
                    if let Some(res) = resource {
                        if res.contains(res_pattern.as_str()) {
                            rule.hit_count += 1;
                            return Some(rule.verdict.clone());
                        }
                    }
                } else {
                    rule.hit_count += 1;
                    return Some(rule.verdict.clone());
                }
            }
        }
        None
    }

    /// Park a request for user approval
    pub async fn park_request(
        &self,
        tool_name: &str,
        arguments: &serde_json::Value,
        resource: Option<&str>,
        agent_id: Option<&str>,
        risk_score: u32,
        threats: &[String],
        reasoning: &str,
        timeout_secs: u64,
    ) -> String {
        let id = Uuid::new_v4().to_string();
        let now = Utc::now();
        let timeout_at = now + chrono::Duration::seconds(timeout_secs as i64);

        let pending = PendingRequest {
            id: id.clone(),
            tool_name: tool_name.to_string(),
            arguments: arguments.clone(),
            resource: resource.map(|s| s.to_string()),
            agent_id: agent_id.map(|s| s.to_string()),
            risk_score,
            threats: threats.to_vec(),
            reasoning: reasoning.to_string(),
            created_at: now,
            timeout_at,
            status: PendingStatus::AwaitingUser,
        };

        self.pending_approvals.lock().await.insert(id.clone(), pending);
        id
    }

    /// Resolve a pending request with user's decision
    pub async fn resolve_request(&self, request_id: &str, approved: bool, remember: bool) -> Option<PendingRequest> {
        let mut pending = self.pending_approvals.lock().await;
        if let Some(mut req) = pending.remove(request_id) {
            req.status = if approved { PendingStatus::Approved } else { PendingStatus::Denied };

            // If user said "remember this", create a learned rule
            if remember {
                let rule = LearnedRule {
                    id: Uuid::new_v4().to_string(),
                    tool_pattern: req.tool_name.clone(),
                    resource_pattern: req.resource.clone(),
                    verdict: if approved { Verdict::Allow } else { Verdict::Block },
                    created_at: Utc::now(),
                    created_from: req.id.clone(),
                    hit_count: 0,
                };
                self.learned_rules.lock().await.push(rule);
            }

            Some(req)
        } else {
            None
        }
    }

    /// Get all pending requests (for the dashboard)
    pub async fn get_pending(&self) -> Vec<PendingRequest> {
        self.pending_approvals.lock().await.values().cloned().collect()
    }

    /// Get all learned rules (for power users)
    pub async fn get_learned_rules(&self) -> Vec<LearnedRule> {
        self.learned_rules.lock().await.clone()
    }

    /// Remove a learned rule by ID
    pub async fn remove_learned_rule(&self, rule_id: &str) -> bool {
        let mut rules = self.learned_rules.lock().await;
        let before = rules.len();
        rules.retain(|r| r.id != rule_id);
        rules.len() < before
    }

    /// Expire timed-out requests. Called periodically.
    pub async fn expire_pending(&self) -> Vec<PendingRequest> {
        let now = Utc::now();
        let mut pending = self.pending_approvals.lock().await;
        let mut expired = Vec::new();

        let timed_out: Vec<String> = pending.iter()
            .filter(|(_, req)| req.timeout_at < now && req.status == PendingStatus::AwaitingUser)
            .map(|(id, _)| id.clone())
            .collect();

        for id in timed_out {
            if let Some(mut req) = pending.remove(&id) {
                req.status = PendingStatus::TimedOut;
                expired.push(req);
            }
        }

        expired
    }
}
