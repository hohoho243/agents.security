//! Stdio transport for MCP proxy.
//!
//! Two modes:
//! 1. Standalone: AEGIS IS the MCP server. Handles tools/list, tools/call directly.
//! 2. Passthrough: AEGIS wraps an upstream MCP server (child process).

use anyhow::{Result, Context};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::process::Command;
use tracing::{info, warn, debug, error};

use super::message::{McpMessage, McpRequest, McpResponse};
use crate::AegisProxy;
use crate::decision::Verdict;

/// Run the stdio MCP proxy.
///
/// Agent (stdin) → AEGIS firewall → upstream MCP server (child process)
/// Agent (stdout) ← AEGIS response filter ← upstream MCP server
pub async fn run_stdio_proxy(proxy: AegisProxy, upstream_cmd: &str, upstream_args: &[String]) -> Result<()> {
    // Spawn the upstream MCP server as a child process
    let mut child = Command::new(upstream_cmd)
        .args(upstream_args)
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::inherit())
        .spawn()
        .context("Failed to spawn upstream MCP server")?;

    let child_stdin = child.stdin.take().expect("child stdin");
    let child_stdout = child.stdout.take().expect("child stdout");

    let mut agent_reader = BufReader::new(tokio::io::stdin()).lines();
    let mut upstream_reader = BufReader::new(child_stdout).lines();
    let mut upstream_writer = child_stdin;
    let mut agent_writer = tokio::io::stdout();

    // Track pending tool calls so we can match responses
    let pending = std::sync::Arc::new(tokio::sync::Mutex::new(
        std::collections::HashMap::<String, String>::new()
    ));

    info!("AEGIS stdio proxy running");

    loop {
        tokio::select! {
            // Agent → AEGIS → Upstream
            line = agent_reader.next_line() => {
                let line = match line? {
                    Some(l) => l,
                    None => {
                        info!("Agent disconnected");
                        break;
                    }
                };

                debug!(direction = "agent→upstream", "message received");

                let msg: McpMessage = match serde_json::from_str(&line) {
                    Ok(m) => m,
                    Err(e) => {
                        warn!("Invalid JSON from agent: {}", e);
                        continue;
                    }
                };

                // Check if this is a tools/call — if so, run through firewall
                if let Some(request) = McpRequest::from_message(&msg) {
                    info!(tool = %request.tool_name, "Inspecting tool call");

                    // Track pending call for response matching
                    {
                        let id_str = request.id.to_string();
                        pending.lock().await.insert(id_str, request.tool_name.clone());
                    }

                    match proxy.process_request(&request).await {
                        Ok(decision) => {
                            match decision.verdict {
                                Verdict::Allow => {
                                    info!(tool = %request.tool_name, "ALLOWED");
                                    // Forward to upstream
                                    upstream_writer.write_all(line.as_bytes()).await?;
                                    upstream_writer.write_all(b"\n").await?;
                                    upstream_writer.flush().await?;
                                }
                                Verdict::Block => {
                                    warn!(tool = %request.tool_name, reason = %decision.reasoning, "BLOCKED");
                                    let error_msg = McpMessage::blocked_error(
                                        request.id,
                                        &decision.reasoning,
                                    );
                                    let json = serde_json::to_string(&error_msg)?;
                                    agent_writer.write_all(json.as_bytes()).await?;
                                    agent_writer.write_all(b"\n").await?;
                                    agent_writer.flush().await?;
                                }
                                Verdict::Escalate => {
                                    warn!(tool = %request.tool_name, "ESCALATED — awaiting user");
                                    let pending_msg = McpMessage::pending_error(request.id);
                                    let json = serde_json::to_string(&pending_msg)?;
                                    agent_writer.write_all(json.as_bytes()).await?;
                                    agent_writer.write_all(b"\n").await?;
                                    agent_writer.flush().await?;
                                }
                            }
                        }
                        Err(e) => {
                            // Fail closed — block on error
                            error!(tool = %request.tool_name, error = %e, "Firewall error — BLOCKING (fail-closed)");
                            let error_msg = McpMessage::blocked_error(
                                request.id,
                                "Internal firewall error — request denied for safety",
                            );
                            let json = serde_json::to_string(&error_msg)?;
                            agent_writer.write_all(json.as_bytes()).await?;
                            agent_writer.write_all(b"\n").await?;
                            agent_writer.flush().await?;
                        }
                    }
                } else {
                    // Not a tools/call — forward transparently
                    upstream_writer.write_all(line.as_bytes()).await?;
                    upstream_writer.write_all(b"\n").await?;
                    upstream_writer.flush().await?;
                }
            }

            // Upstream → AEGIS → Agent
            line = upstream_reader.next_line() => {
                let line = match line? {
                    Some(l) => l,
                    None => {
                        info!("Upstream MCP server disconnected");
                        break;
                    }
                };

                debug!(direction = "upstream→agent", "response received");

                let msg: McpMessage = match serde_json::from_str(&line) {
                    Ok(m) => m,
                    Err(e) => {
                        warn!("Invalid JSON from upstream: {}", e);
                        // Forward raw to agent anyway
                        agent_writer.write_all(line.as_bytes()).await?;
                        agent_writer.write_all(b"\n").await?;
                        agent_writer.flush().await?;
                        continue;
                    }
                };

                // Check if this response matches a pending tools/call
                if msg.is_response() {
                    let id_str = msg.id.as_ref().map(|v| v.to_string()).unwrap_or_default();
                    let tool_name = pending.lock().await.remove(&id_str);

                    if let Some(tool_name) = tool_name {
                        if let Some(mut response) = McpResponse::from_message(&msg, &tool_name) {
                            // Filter response content through AEGIS
                            proxy.filter_response(&mut response);
                            let filtered_msg = response.to_message();
                            let json = serde_json::to_string(&filtered_msg)?;
                            agent_writer.write_all(json.as_bytes()).await?;
                            agent_writer.write_all(b"\n").await?;
                            agent_writer.flush().await?;
                            continue;
                        }
                    }
                }

                // Forward other messages transparently
                agent_writer.write_all(line.as_bytes()).await?;
                agent_writer.write_all(b"\n").await?;
                agent_writer.flush().await?;
            }
        }
    }

    info!("AEGIS proxy shutting down");
    Ok(())
}

/// Run AEGIS as a standalone MCP server.
/// AEGIS directly handles all MCP protocol messages.
/// tools/list returns tools from registered services.
/// tools/call goes through the firewall then executes via built-in or wrapped adapters.
pub async fn run_standalone_server(proxy: AegisProxy) -> Result<()> {
    let mut reader = BufReader::new(tokio::io::stdin()).lines();
    let mut writer = tokio::io::stdout();

    info!("AEGIS standalone MCP server running on stdio");

    loop {
        let line = match reader.next_line().await? {
            Some(l) => l,
            None => {
                info!("Agent disconnected");
                break;
            }
        };

        let msg: McpMessage = match serde_json::from_str(&line) {
            Ok(m) => m,
            Err(e) => {
                warn!("Invalid JSON from agent: {}", e);
                continue;
            }
        };

        let response = handle_standalone_message(&proxy, &msg).await;

        if let Some(resp) = response {
            let json = serde_json::to_string(&resp)?;
            writer.write_all(json.as_bytes()).await?;
            writer.write_all(b"\n").await?;
            writer.flush().await?;
        }
    }

    info!("AEGIS standalone server shutting down");
    Ok(())
}

/// Handle a single MCP message in standalone mode
async fn handle_standalone_message(proxy: &AegisProxy, msg: &McpMessage) -> Option<McpMessage> {
    let method = msg.method.as_deref()?;
    let id = msg.id.clone();

    match method {
        "initialize" => {
            info!("MCP initialize");
            Some(McpMessage {
                jsonrpc: "2.0".to_string(),
                id,
                method: None,
                params: None,
                result: Some(serde_json::json!({
                    "protocolVersion": "2024-11-05",
                    "capabilities": {
                        "tools": { "listChanged": false }
                    },
                    "serverInfo": {
                        "name": "aegis-proxy",
                        "version": "0.1.0"
                    }
                })),
                error: None,
            })
        }

        "notifications/initialized" => {
            debug!("Client initialized notification");
            None // Notifications don't get responses
        }

        "tools/list" => {
            info!("tools/list — returning registered service tools");
            let tools: Vec<serde_json::Value> = proxy.services.list_tools()
                .iter()
                .map(|(_, tool)| {
                    serde_json::json!({
                        "name": tool.name,
                        "description": tool.description,
                        "inputSchema": tool.input_schema,
                    })
                })
                .collect();

            Some(McpMessage {
                jsonrpc: "2.0".to_string(),
                id,
                method: None,
                params: None,
                result: Some(serde_json::json!({ "tools": tools })),
                error: None,
            })
        }

        "tools/call" => {
            let request = match McpRequest::from_message(msg) {
                Some(r) => r,
                None => {
                    return Some(McpMessage::blocked_error(
                        id.unwrap_or(serde_json::Value::Null),
                        "Invalid tools/call request",
                    ));
                }
            };

            let req_id = request.id.clone();
            info!(tool = %request.tool_name, "Inspecting tool call");

            // Run through the firewall
            match proxy.process_request(&request).await {
                Ok(decision) => match decision.verdict {
                    Verdict::Allow => {
                        info!(tool = %request.tool_name, "ALLOWED — executing");
                        // Execute the tool via service adapter
                        match proxy.execute_tool(&request).await {
                            Ok(result) => {
                                // Filter the response before sending to agent
                                let result_str = serde_json::to_string(&result).unwrap_or_default();
                                let filtered = crate::detection::patterns::redact_text(&result_str);
                                let filtered_result: serde_json::Value = serde_json::from_str(&filtered)
                                    .unwrap_or(result);

                                Some(McpMessage {
                                    jsonrpc: "2.0".to_string(),
                                    id: Some(req_id),
                                    method: None,
                                    params: None,
                                    result: Some(filtered_result),
                                    error: None,
                                })
                            }
                            Err(e) => {
                                error!(tool = %request.tool_name, error = %e, "Tool execution failed");
                                Some(McpMessage {
                                    jsonrpc: "2.0".to_string(),
                                    id: Some(req_id),
                                    method: None,
                                    params: None,
                                    result: None,
                                    error: Some(serde_json::json!({
                                        "code": -32000,
                                        "message": format!("Tool execution failed: {}", e)
                                    })),
                                })
                            }
                        }
                    }
                    Verdict::Block => {
                        warn!(tool = %request.tool_name, reason = %decision.reasoning, "BLOCKED");
                        Some(McpMessage::blocked_error(req_id, &decision.reasoning))
                    }
                    Verdict::Escalate => {
                        warn!(tool = %request.tool_name, "ESCALATED — awaiting user");
                        Some(McpMessage::pending_error(req_id))
                    }
                },
                Err(e) => {
                    error!(tool = %request.tool_name, error = %e, "Firewall error — BLOCKING (fail-closed)");
                    Some(McpMessage::blocked_error(
                        req_id,
                        "Internal firewall error — request denied for safety",
                    ))
                }
            }
        }

        _ => {
            debug!(method, "Unhandled MCP method");
            if msg.is_request() {
                Some(McpMessage {
                    jsonrpc: "2.0".to_string(),
                    id,
                    method: None,
                    params: None,
                    result: None,
                    error: Some(serde_json::json!({
                        "code": -32601,
                        "message": format!("Method not found: {}", method)
                    })),
                })
            } else {
                None
            }
        }
    }
}
