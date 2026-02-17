//! Tauri IPC commands — the bridge between React frontend and Rust backend.
//! Each command is callable from the frontend via `invoke()`.

use tauri::State;
use serde::{Serialize, Deserialize};

use crate::AppState;

/// Get today's activity stats for the dashboard
#[tauri::command]
pub async fn get_stats(state: State<'_, AppState>) -> Result<StatsResponse, String> {
    let proxy = state.proxy.lock().await;
    let stats = proxy.audit.get_today_stats().map_err(|e| e.to_string())?;
    Ok(StatsResponse {
        allowed: stats.allowed,
        blocked: stats.blocked,
        escalated: stats.escalated,
        total: stats.total,
    })
}

#[derive(Serialize)]
pub struct StatsResponse {
    pub allowed: u32,
    pub blocked: u32,
    pub escalated: u32,
    pub total: u32,
}

/// Get recent activity events for the feed
#[tauri::command]
pub async fn get_recent_events(
    state: State<'_, AppState>,
    limit: Option<u32>,
) -> Result<Vec<serde_json::Value>, String> {
    let proxy = state.proxy.lock().await;
    let events = proxy.audit.get_recent_events(limit.unwrap_or(50) as usize)
        .map_err(|e| e.to_string())?;
    Ok(events)
}

/// Get pending approval requests
#[tauri::command]
pub async fn get_pending_approvals(
    state: State<'_, AppState>,
) -> Result<Vec<serde_json::Value>, String> {
    let proxy = state.proxy.lock().await;
    let pending = proxy.interceptor.get_pending().await;
    serde_json::to_value(&pending)
        .map(|v| {
            v.as_array().cloned().unwrap_or_default()
        })
        .map_err(|e| e.to_string())
}

/// Resolve a pending approval (allow/deny/remember)
#[tauri::command]
pub async fn resolve_approval(
    state: State<'_, AppState>,
    request_id: String,
    approved: bool,
    remember: bool,
) -> Result<bool, String> {
    let proxy = state.proxy.lock().await;
    let result = proxy.interceptor.resolve_request(&request_id, approved, remember).await;
    Ok(result.is_some())
}

/// Get current sensitivity level
#[tauri::command]
pub async fn get_sensitivity(state: State<'_, AppState>) -> Result<u8, String> {
    let proxy = state.proxy.lock().await;
    Ok(proxy.config.sensitivity)
}

/// Set sensitivity level (1-10)
#[tauri::command]
pub async fn set_sensitivity(
    state: State<'_, AppState>,
    level: u8,
) -> Result<u8, String> {
    let mut proxy = state.proxy.lock().await;
    let clamped = level.clamp(1, 10);
    proxy.config.sensitivity = clamped;
    proxy.detection = agents_security_proxy::detection::engine::DetectionEngine::new(clamped);
    proxy.risk_scorer = agents_security_proxy::analysis::risk::RiskScorer::new(clamped);
    Ok(clamped)
}

/// Get learned rules (for power users)
#[tauri::command]
pub async fn get_learned_rules(
    state: State<'_, AppState>,
) -> Result<Vec<serde_json::Value>, String> {
    let proxy = state.proxy.lock().await;
    let rules = proxy.interceptor.get_learned_rules().await;
    serde_json::to_value(&rules)
        .map(|v| v.as_array().cloned().unwrap_or_default())
        .map_err(|e| e.to_string())
}

/// Remove a learned rule
#[tauri::command]
pub async fn remove_learned_rule(
    state: State<'_, AppState>,
    rule_id: String,
) -> Result<bool, String> {
    let proxy = state.proxy.lock().await;
    Ok(proxy.interceptor.remove_learned_rule(&rule_id).await)
}

/// Verify audit chain integrity
#[tauri::command]
pub async fn verify_audit_chain(
    state: State<'_, AppState>,
) -> Result<AuditChainStatus, String> {
    let proxy = state.proxy.lock().await;
    let (total, broken_at) = proxy.audit.verify_chain().map_err(|e| e.to_string())?;
    Ok(AuditChainStatus {
        total_events: total,
        is_valid: broken_at.is_none(),
        broken_at_index: broken_at,
    })
}

#[derive(Serialize)]
pub struct AuditChainStatus {
    pub total_events: usize,
    pub is_valid: bool,
    pub broken_at_index: Option<usize>,
}

// === Service Management Commands ===

/// List registered services
#[tauri::command]
pub async fn list_services(
    state: State<'_, AppState>,
) -> Result<Vec<serde_json::Value>, String> {
    let proxy = state.proxy.lock().await;
    let services = proxy.services.list();
    serde_json::to_value(&services)
        .map(|v| v.as_array().cloned().unwrap_or_default())
        .map_err(|e| e.to_string())
}

/// Register a wrapped MCP server
#[tauri::command]
pub async fn register_wrapped_service(
    state: State<'_, AppState>,
    id: String,
    display_name: String,
    command: String,
    args: Vec<String>,
    sandboxed: bool,
) -> Result<bool, String> {
    let proxy = state.proxy.lock().await;
    proxy.register_wrapped_service(&id, &display_name, &command, &args, sandboxed);
    Ok(true)
}

/// Get enforcement layer status
#[tauri::command]
pub async fn get_enforcement_status(
    state: State<'_, AppState>,
) -> Result<serde_json::Value, String> {
    let proxy = state.proxy.lock().await;
    serde_json::to_value(&proxy.enforcement_status)
        .map_err(|e| e.to_string())
}

/// Register service credentials
#[tauri::command]
pub async fn register_service_credentials(
    state: State<'_, AppState>,
    service_id: String,
    display_name: String,
    access_token: String,
) -> Result<bool, String> {
    let proxy = state.proxy.lock().await;
    proxy.credentials.register_service(
        &service_id,
        &display_name,
        agents_security_proxy::enforcement::credentials::AuthType::Bearer,
        Some(&access_token),
        None,
    ).map_err(|e| e.to_string())?;
    Ok(true)
}

/// List service credentials (metadata only, never secrets)
#[tauri::command]
pub async fn list_service_credentials(
    state: State<'_, AppState>,
) -> Result<Vec<serde_json::Value>, String> {
    let proxy = state.proxy.lock().await;
    let creds = proxy.credentials.list_services();
    serde_json::to_value(&creds)
        .map(|v| v.as_array().cloned().unwrap_or_default())
        .map_err(|e| e.to_string())
}
