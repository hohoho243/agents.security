//! Agents.Security Tauri Application — bridges Rust backend to React frontend.

mod commands;
mod tray;

use std::sync::Arc;
use tokio::sync::Mutex;
use tracing::info;

use agents_security_proxy::{SecurityProxy, SecurityConfig, SecurityEvent};

/// Shared application state accessible from Tauri commands
pub struct AppState {
    pub proxy: Arc<Mutex<SecurityProxy>>,
    pub event_rx: flume::Receiver<SecurityEvent>,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tracing_subscriber::fmt()
        .with_env_filter("agents_security=info")
        .init();

    info!("Agents.Security Desktop App starting");

    let config = SecurityConfig::default();
    let proxy = SecurityProxy::new(config).expect("Failed to initialize Agents.Security proxy");
    let event_rx = proxy.event_rx.clone();

    let state = AppState {
        proxy: Arc::new(Mutex::new(proxy)),
        event_rx,
    };

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(state)
        .invoke_handler(tauri::generate_handler![
            commands::get_stats,
            commands::get_recent_events,
            commands::get_pending_approvals,
            commands::resolve_approval,
            commands::get_sensitivity,
            commands::set_sensitivity,
            commands::get_learned_rules,
            commands::remove_learned_rule,
            commands::verify_audit_chain,
            commands::list_services,
            commands::register_wrapped_service,
            commands::get_enforcement_status,
            commands::register_service_credentials,
            commands::list_service_credentials,
        ])
        .setup(|_app| {
            info!("Agents.Security ready");
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error running Agents.Security");
}
