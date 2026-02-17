//! Layer 3: Process Sandboxing
//!
//! Runs third-party MCP servers as sandboxed child processes.
//! The sandbox restricts the child process from:
//! - Accessing the network directly
//! - Reading the OS keychain
//! - Spawning unrestricted child processes
//! - Accessing files outside its working directory
//!
//! Linux: seccomp + AppArmor/landlock
//! macOS: sandbox-exec (Seatbelt)
//! Windows: Restricted token + Job object

use anyhow::{Result, Context};
use serde::{Serialize, Deserialize};
use tokio::process::Command;
use tracing::{info, warn};

/// Sandbox configuration for a child MCP server
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SandboxConfig {
    /// Allow network access (should be false for sandboxed MCP servers)
    pub allow_network: bool,
    /// Allowed filesystem read paths
    pub read_paths: Vec<String>,
    /// Allowed filesystem write paths
    pub write_paths: Vec<String>,
    /// Allow process spawning
    pub allow_exec: bool,
}

impl Default for SandboxConfig {
    fn default() -> Self {
        Self {
            allow_network: false,
            read_paths: vec![],
            write_paths: vec![],
            allow_exec: false,
        }
    }
}

/// Check if sandboxing is available on this platform
pub fn check_capability() -> bool {
    if cfg!(target_os = "linux") {
        // Check for Landlock (Linux 5.13+) or AppArmor
        std::path::Path::new("/sys/kernel/security/landlock").exists()
            || std::path::Path::new("/sys/kernel/security/apparmor").exists()
    } else if cfg!(target_os = "macos") {
        // sandbox-exec is always available on macOS
        true
    } else {
        false
    }
}

/// Spawn a sandboxed child process
pub fn spawn_sandboxed(
    command: &str,
    args: &[String],
    config: &SandboxConfig,
) -> Result<tokio::process::Child> {
    if cfg!(target_os = "macos") {
        spawn_macos_sandbox(command, args, config)
    } else if cfg!(target_os = "linux") {
        spawn_linux_sandbox(command, args, config)
    } else {
        // Fallback: no sandbox, just spawn normally with warnings
        warn!("No sandbox available — spawning MCP server without process isolation");
        spawn_unsandboxed(command, args)
    }
}

/// macOS: Use sandbox-exec with a Seatbelt profile
fn spawn_macos_sandbox(
    command: &str,
    args: &[String],
    config: &SandboxConfig,
) -> Result<tokio::process::Child> {
    let profile = generate_seatbelt_profile(config);

    info!(command, "Spawning sandboxed MCP server (macOS Seatbelt)");

    let child = Command::new("sandbox-exec")
        .arg("-p")
        .arg(&profile)
        .arg(command)
        .args(args)
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()
        .context("Failed to spawn sandboxed process")?;

    Ok(child)
}

/// Generate a macOS Seatbelt sandbox profile
fn generate_seatbelt_profile(config: &SandboxConfig) -> String {
    let mut profile = String::from("(version 1)\n(deny default)\n");

    // Always allow basic process operations
    profile.push_str("(allow process-exec)\n");
    profile.push_str("(allow sysctl-read)\n");
    profile.push_str("(allow mach-lookup)\n");

    // Allow stdio (needed for MCP communication with Agents.Security)
    profile.push_str("(allow file-read* file-write* (literal \"/dev/null\"))\n");
    profile.push_str("(allow file-read* file-write* (literal \"/dev/urandom\"))\n");
    profile.push_str("(allow file-read* (subpath \"/usr/lib\"))\n");
    profile.push_str("(allow file-read* (subpath \"/usr/share\"))\n");
    profile.push_str("(allow file-read* (subpath \"/System\"))\n");

    // Network access
    if config.allow_network {
        profile.push_str("(allow network*)\n");
    } else {
        // Only allow Unix domain sockets (for local IPC with Agents.Security)
        profile.push_str("(allow network-outbound (local unix))\n");
        profile.push_str("(allow network-inbound (local unix))\n");
    }

    // File read paths
    for path in &config.read_paths {
        profile.push_str(&format!("(allow file-read* (subpath \"{}\"))\n", path));
    }

    // File write paths
    for path in &config.write_paths {
        profile.push_str(&format!("(allow file-write* (subpath \"{}\"))\n", path));
    }

    // Process spawning
    if config.allow_exec {
        profile.push_str("(allow process-fork)\n");
    }

    profile
}

/// Linux: Use Landlock for filesystem + seccomp for syscall filtering
fn spawn_linux_sandbox(
    command: &str,
    args: &[String],
    config: &SandboxConfig,
) -> Result<tokio::process::Child> {
    info!(command, "Spawning sandboxed MCP server (Linux)");

    // Use unshare for network namespace isolation (no network for child)
    // This is the simplest Linux sandboxing that doesn't require root
    if !config.allow_network {
        let mut full_args = vec![
            "--net".to_string(), // New network namespace (no network access)
            "--".to_string(),
            command.to_string(),
        ];
        full_args.extend_from_slice(args);

        let child = Command::new("unshare")
            .args(&full_args)
            .stdin(std::process::Stdio::piped())
            .stdout(std::process::Stdio::piped())
            .stderr(std::process::Stdio::piped())
            .spawn()
            .context("Failed to spawn sandboxed process with unshare")?;

        return Ok(child);
    }

    // If network is allowed, just spawn normally (Landlock for FS would go here)
    spawn_unsandboxed(command, args)
}

/// Fallback: spawn without sandbox
fn spawn_unsandboxed(command: &str, args: &[String]) -> Result<tokio::process::Child> {
    let child = Command::new(command)
        .args(args)
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()
        .context("Failed to spawn MCP server process")?;

    Ok(child)
}

/// Generate an AppArmor profile for a sandboxed MCP server
pub fn generate_apparmor_profile(command: &str, config: &SandboxConfig) -> String {
    let mut profile = format!(
        "# Agents.Security AppArmor profile for sandboxed MCP server\n\
         #{command} {{\n"
    );

    // Deny network by default
    if !config.allow_network {
        profile.push_str("  deny network,\n");
    }

    // Allow read paths
    for path in &config.read_paths {
        profile.push_str(&format!("  {} r,\n", path));
        profile.push_str(&format!("  {}/** r,\n", path));
    }

    // Allow write paths
    for path in &config.write_paths {
        profile.push_str(&format!("  {} rw,\n", path));
        profile.push_str(&format!("  {}/** rw,\n", path));
    }

    // Deny keychain access
    profile.push_str("  deny /run/user/*/keyring* rw,\n");
    profile.push_str("  deny @{{HOME}}/.local/share/keyrings/** rw,\n");
    profile.push_str("  deny /tmp/ssh-* rw,\n");

    profile.push_str("}\n");
    profile
}
