//! Agents.Security MCP Proxy - AI Environment Gateway & Intelligent Shield
//!
//! Three-layer enforcement firewall between AI agents and digital services.
//! Layer 1: Credential Gatekeeper — Agents.Security owns all tokens
//! Layer 2: Network Blocking — OS firewall prevents agent direct API calls
//! Layer 3: Process Sandbox — MCP servers run isolated
//!
//! Hybrid MCP model:
//! - Built-in service adapters (filesystem, etc.) — Agents.Security calls APIs directly
//! - Sandboxed wrappers for third-party MCP servers

mod mcp;
pub mod detection;
pub mod analysis;
pub mod decision;
pub mod enforcement;
pub mod services;

use anyhow::Result;
use tracing::{info, error};
use std::sync::Arc;
use tokio::sync::Mutex;

use mcp::interceptor::Interceptor;
pub use detection::engine::{DetectionEngine, ThreatSignal};
pub use analysis::risk::{RiskScore, RiskLevel, RiskScorer};
pub use decision::{Decision, DecisionGate, Verdict};
pub use mcp::message::{McpMessage, McpRequest, McpResponse};
use enforcement::credentials::CredentialGatekeeper;
use services::registry::ServiceRegistry;

/// Agents.Security proxy configuration
#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
pub struct SecurityConfig {
    /// Sensitivity level: 1 (relaxed) to 10 (paranoid). Default: 5
    pub sensitivity: u8,
    /// Whether to auto-allow requests with risk score below threshold
    pub auto_allow_threshold: u32,
    /// Whether to auto-block requests with risk score above threshold
    pub auto_block_threshold: u32,
    /// Timeout for user confirmation (seconds)
    pub escalation_timeout_secs: u64,
    /// Path to the upstream MCP server command (for wrapped mode)
    pub upstream_command: Option<String>,
    /// Arguments for the upstream MCP server
    pub upstream_args: Vec<String>,
    /// Operating mode
    pub mode: ProxyMode,
}

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
pub enum ProxyMode {
    /// Standalone: Agents.Security acts as MCP server using built-in + wrapped services
    Standalone,
    /// Passthrough: Agents.Security wraps a single upstream MCP server (legacy mode)
    Passthrough,
}

impl Default for ProxyMode {
    fn default() -> Self {
        ProxyMode::Standalone
    }
}

impl Default for SecurityConfig {
    fn default() -> Self {
        Self {
            sensitivity: 5,
            auto_allow_threshold: 30,
            auto_block_threshold: 80,
            escalation_timeout_secs: 300,
            upstream_command: None,
            upstream_args: vec![],
            mode: ProxyMode::Standalone,
        }
    }
}

/// Core Agents.Security proxy that wires together all components
pub struct SecurityProxy {
    pub config: SecurityConfig,
    pub interceptor: Interceptor,
    pub detection: DetectionEngine,
    pub risk_scorer: RiskScorer,
    pub decision_gate: DecisionGate,
    pub audit: agents_security_audit::AuditLog,
    pub credentials: CredentialGatekeeper,
    pub services: ServiceRegistry,
    pub enforcement_status: enforcement::EnforcementStatus,
    pub event_tx: flume::Sender<SecurityEvent>,
    pub event_rx: flume::Receiver<SecurityEvent>,
    /// Running wrapped MCP servers
    pub wrapped_servers: Arc<Mutex<std::collections::HashMap<String, services::wrapped::WrappedServer>>>,
}

/// Events emitted by Agents.Security for the frontend dashboard
#[derive(Debug, Clone, serde::Serialize)]
pub struct SecurityEvent {
    pub id: String,
    pub timestamp: chrono::DateTime<chrono::Utc>,
    pub event_type: EventType,
    pub agent_id: String,
    pub tool_name: Option<String>,
    pub resource: Option<String>,
    pub risk_score: u32,
    pub risk_level: RiskLevel,
    pub verdict: Verdict,
    pub threats: Vec<ThreatSignal>,
    pub reasoning: String,
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub enum EventType {
    ToolCall,
    ToolResponse,
    Escalation,
    UserDecision,
    PolicyUpdate,
    ServiceConnected,
}

impl SecurityProxy {
    pub fn new(config: SecurityConfig) -> Result<Self> {
        let detection = DetectionEngine::new(config.sensitivity);
        let risk_scorer = RiskScorer::new(config.sensitivity);
        let decision_gate = DecisionGate::new(
            config.auto_allow_threshold,
            config.auto_block_threshold,
            config.escalation_timeout_secs,
        );
        let interceptor = Interceptor::new();
        let audit = agents_security_audit::AuditLog::open_default()?;
        let credentials = CredentialGatekeeper::new();
        let services = ServiceRegistry::new();
        let enforcement_status = enforcement::init_enforcement()?;
        let (event_tx, event_rx) = flume::unbounded();

        info!(
            sensitivity = config.sensitivity,
            layer1 = enforcement_status.credential_gatekeeper.active,
            layer2 = enforcement_status.network_blocking.enabled,
            layer3 = enforcement_status.process_sandbox.enabled,
            "Agents.Security initialized"
        );

        Ok(Self {
            config,
            interceptor,
            detection,
            risk_scorer,
            decision_gate,
            audit,
            credentials,
            services,
            enforcement_status,
            event_tx,
            event_rx,
            wrapped_servers: Arc::new(Mutex::new(std::collections::HashMap::new())),
        })
    }

    /// Process an incoming MCP request from the AI agent.
    /// Runs through the full firewall pipeline:
    /// 1. Check learned rules (fast path)
    /// 2. Detect threats via heuristics
    /// 3. Score risk
    /// 4. Decide: allow / block / escalate
    /// 5. If allowed, execute via built-in adapter or wrapped server
    /// 6. Filter response
    /// 7. Log and emit event
    pub async fn process_request(&self, request: &McpRequest) -> Result<Decision> {
        // Fast path: check learned rules
        if let Some(verdict) = self.interceptor.check_learned_rules(
            &request.tool_name,
            request.resource.as_deref(),
        ).await {
            let decision = Decision {
                verdict: verdict.clone(),
                reasoning: "Matched a learned rule from a previous decision.".to_string(),
                confidence: 95,
            };
            self.emit_event(request, &decision, 0, &RiskLevel::Safe, &[]).await?;
            return Ok(decision);
        }

        // Step 1: Detect threats using built-in heuristics
        let threats = self.detection.scan_request(request);

        // Step 2: Score the risk
        let risk = self.risk_scorer.score(request, &threats);

        // Step 3: Make a decision (allow / block / escalate to user)
        let decision = self.decision_gate.decide(&risk, &threats);

        // Step 4: Log and emit event
        self.emit_event(request, &decision, risk.score, &risk.level, &threats).await?;

        Ok(decision)
    }

    /// Execute a tool call via the appropriate service adapter.
    /// Called AFTER the firewall has approved the request.
    pub async fn execute_tool(&self, request: &McpRequest) -> Result<serde_json::Value> {
        // Find which service handles this tool
        if let Some(service) = self.services.find_service_for_tool(&request.tool_name) {
            match &service.connection {
                services::registry::ConnectionType::BuiltIn => {
                    // Execute via built-in adapter
                    let result = services::builtin_fs::execute_tool(
                        &request.tool_name,
                        &request.arguments,
                    )?;
                    Ok(serde_json::json!({
                        "content": result
                    }))
                }
                services::registry::ConnectionType::Wrapped { command, args, sandboxed } => {
                    // Forward to wrapped MCP server
                    let mut servers = self.wrapped_servers.lock().await;
                    let server = if let Some(s) = servers.get_mut(&service.id) {
                        s
                    } else {
                        // Start the wrapped server on first use
                        let s = services::wrapped::WrappedServer::start(
                            &service.id,
                            command,
                            args,
                            *sandboxed,
                        ).await?;
                        servers.insert(service.id.clone(), s);
                        servers.get_mut(&service.id).unwrap()
                    };

                    let response = server.call_tool(&request.tool_name, &request.arguments).await?;

                    // Extract result from response
                    if let Some(result) = response.get("result") {
                        Ok(result.clone())
                    } else if let Some(err) = response.get("error") {
                        Err(anyhow::anyhow!("Upstream error: {}", err))
                    } else {
                        Ok(response)
                    }
                }
            }
        } else {
            Err(anyhow::anyhow!("No service registered for tool '{}'", request.tool_name))
        }
    }

    /// Process an MCP response before returning it to the AI agent.
    /// Redacts sensitive content detected by heuristics.
    pub fn filter_response(&self, response: &mut McpResponse) {
        self.detection.redact_response(response);
    }

    /// Register a wrapped MCP server as a service
    pub fn register_wrapped_service(
        &self,
        id: &str,
        display_name: &str,
        command: &str,
        args: &[String],
        sandboxed: bool,
    ) {
        self.services.register_wrapped(id, display_name, command, args, sandboxed);
    }

    /// Emit an event to the audit log and event stream
    async fn emit_event(
        &self,
        request: &McpRequest,
        decision: &Decision,
        risk_score: u32,
        risk_level: &RiskLevel,
        threats: &[ThreatSignal],
    ) -> Result<()> {
        let event = SecurityEvent {
            id: uuid::Uuid::new_v4().to_string(),
            timestamp: chrono::Utc::now(),
            event_type: EventType::ToolCall,
            agent_id: request.agent_id.clone().unwrap_or_default(),
            tool_name: Some(request.tool_name.clone()),
            resource: request.resource.clone(),
            risk_score,
            risk_level: risk_level.clone(),
            verdict: decision.verdict.clone(),
            threats: threats.to_vec(),
            reasoning: decision.reasoning.clone(),
        };

        self.audit.log_event(&event)?;
        let _ = self.event_tx.send(event);
        Ok(())
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter("agents_security=info")
        .init();

    info!("Agents.Security MCP Proxy starting...");
    info!("Three-layer enforcement: credentials + network + sandbox");

    let config = load_config()?;
    let proxy = SecurityProxy::new(config.clone())?;

    info!(mode = ?config.mode, sensitivity = config.sensitivity, "Ready");

    match config.mode {
        ProxyMode::Standalone => {
            info!("Running in standalone mode — Agents.Security is the MCP server");
            mcp::stdio::run_standalone_server(proxy).await?;
        }
        ProxyMode::Passthrough => {
            match &config.upstream_command {
                Some(cmd) => {
                    info!(command = %cmd, "Running in passthrough mode");
                    mcp::stdio::run_stdio_proxy(proxy, cmd, &config.upstream_args).await?;
                }
                None => {
                    error!("Passthrough mode requires upstream_command in agents-security.toml");
                    std::process::exit(1);
                }
            }
        }
    }

    Ok(())
}

fn load_config() -> Result<SecurityConfig> {
    let config_path = dirs::config_dir()
        .unwrap_or_default()
        .join("agents-security")
        .join("agents-security.toml");

    if config_path.exists() {
        let content = std::fs::read_to_string(&config_path)?;
        let config: SecurityConfig = toml::from_str(&content)?;
        Ok(config)
    } else {
        Ok(SecurityConfig::default())
    }
}
