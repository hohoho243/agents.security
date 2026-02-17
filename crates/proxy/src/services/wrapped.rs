//! Sandboxed MCP server wrapper.
//!
//! Runs a third-party MCP server as a sandboxed child process.
//! Agents.Security communicates with it via stdio, just like an agent would,
//! but the child process:
//! - Has no network access (sandbox Layer 3)
//! - Has no keychain access (sandbox Layer 3)
//! - Gets credentials injected by Agents.Security (Layer 1)

use anyhow::{Result, Context};
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tracing::{info, warn, debug};

use crate::enforcement::sandbox::{SandboxConfig, spawn_sandboxed};

/// A running wrapped MCP server
pub struct WrappedServer {
    child: tokio::process::Child,
    stdin: tokio::process::ChildStdin,
    stdout_reader: BufReader<tokio::process::ChildStdout>,
    pub service_id: String,
}

impl WrappedServer {
    /// Start a wrapped MCP server
    pub async fn start(
        service_id: &str,
        command: &str,
        args: &[String],
        sandboxed: bool,
    ) -> Result<Self> {
        info!(service = service_id, command, sandboxed, "Starting wrapped MCP server");

        let mut child = if sandboxed {
            let config = SandboxConfig {
                allow_network: false,  // No direct network
                read_paths: vec![],     // Minimal filesystem
                write_paths: vec![],
                allow_exec: false,      // No spawning children
            };
            spawn_sandboxed(command, args, &config)?
        } else {
            warn!(service = service_id, "Starting MCP server WITHOUT sandbox");
            tokio::process::Command::new(command)
                .args(args)
                .stdin(std::process::Stdio::piped())
                .stdout(std::process::Stdio::piped())
                .stderr(std::process::Stdio::piped())
                .spawn()
                .context("Failed to spawn MCP server")?
        };

        let stdin = child.stdin.take().expect("child stdin");
        let stdout = child.stdout.take().expect("child stdout");
        let stdout_reader = BufReader::new(stdout);

        info!(service = service_id, "Wrapped MCP server started");

        Ok(Self {
            child,
            stdin,
            stdout_reader,
            service_id: service_id.to_string(),
        })
    }

    /// Send a JSON-RPC message to the wrapped server and get the response
    pub async fn call(&mut self, message: &str) -> Result<String> {
        debug!(service = %self.service_id, "Forwarding to wrapped server");

        // Write the message
        self.stdin.write_all(message.as_bytes()).await?;
        self.stdin.write_all(b"\n").await?;
        self.stdin.flush().await?;

        // Read the response
        let mut response = String::new();
        self.stdout_reader.read_line(&mut response).await?;

        if response.is_empty() {
            return Err(anyhow::anyhow!("Wrapped server returned empty response"));
        }

        Ok(response.trim().to_string())
    }

    /// Send initialize message and get capabilities
    pub async fn initialize(&mut self) -> Result<serde_json::Value> {
        let init_msg = serde_json::json!({
            "jsonrpc": "2.0",
            "id": 0,
            "method": "initialize",
            "params": {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {
                    "name": "agents-security-proxy",
                    "version": "0.1.0"
                }
            }
        });

        let response = self.call(&serde_json::to_string(&init_msg)?).await?;
        let parsed: serde_json::Value = serde_json::from_str(&response)?;
        Ok(parsed)
    }

    /// Get the list of tools from the wrapped server
    pub async fn list_tools(&mut self) -> Result<Vec<serde_json::Value>> {
        let msg = serde_json::json!({
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/list",
            "params": {}
        });

        let response = self.call(&serde_json::to_string(&msg)?).await?;
        let parsed: serde_json::Value = serde_json::from_str(&response)?;

        let tools = parsed
            .get("result")
            .and_then(|r| r.get("tools"))
            .and_then(|t| t.as_array())
            .cloned()
            .unwrap_or_default();

        Ok(tools)
    }

    /// Forward a tools/call to the wrapped server
    pub async fn call_tool(&mut self, tool_name: &str, arguments: &serde_json::Value) -> Result<serde_json::Value> {
        let msg = serde_json::json!({
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {
                "name": tool_name,
                "arguments": arguments
            }
        });

        let response = self.call(&serde_json::to_string(&msg)?).await?;
        let parsed: serde_json::Value = serde_json::from_str(&response)?;
        Ok(parsed)
    }

    /// Stop the wrapped server
    pub async fn stop(&mut self) -> Result<()> {
        info!(service = %self.service_id, "Stopping wrapped MCP server");
        let _ = self.child.kill().await;
        Ok(())
    }

    /// Check if the server process is still running
    pub fn is_running(&mut self) -> bool {
        match self.child.try_wait() {
            Ok(None) => true,
            _ => false,
        }
    }
}
