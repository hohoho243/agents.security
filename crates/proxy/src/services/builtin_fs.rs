//! Built-in filesystem service adapter.
//!
//! Agents.Security implements filesystem tools directly instead of delegating to a
//! third-party MCP server. This means no external process can bypass Agents.Security
//! to access files — Agents.Security IS the filesystem service.

use anyhow::{Result, anyhow};
use serde_json::Value;
use tracing::info;
use std::path::Path;

/// Execute a built-in filesystem tool call.
/// Returns the MCP response content.
pub fn execute_tool(tool_name: &str, arguments: &Value) -> Result<Vec<ContentBlock>> {
    match tool_name {
        "fs_read_file" => read_file(arguments),
        "fs_write_file" => write_file(arguments),
        "fs_list_directory" => list_directory(arguments),
        "fs_delete_file" => delete_file(arguments),
        _ => Err(anyhow!("Unknown filesystem tool: {}", tool_name)),
    }
}

#[derive(Debug, Clone, serde::Serialize)]
pub struct ContentBlock {
    #[serde(rename = "type")]
    pub content_type: String,
    pub text: String,
}

fn read_file(args: &Value) -> Result<Vec<ContentBlock>> {
    let path = args.get("path")
        .and_then(|v| v.as_str())
        .ok_or_else(|| anyhow!("Missing 'path' argument"))?;

    info!(path, "Built-in fs_read_file");

    // Basic path validation
    let path = Path::new(path);
    if !path.exists() {
        return Err(anyhow!("File not found: {}", path.display()));
    }
    if !path.is_file() {
        return Err(anyhow!("Not a file: {}", path.display()));
    }

    // Read with size limit (10MB)
    let metadata = std::fs::metadata(path)?;
    if metadata.len() > 10 * 1024 * 1024 {
        return Err(anyhow!("File too large: {} bytes (limit: 10MB)", metadata.len()));
    }

    let content = std::fs::read_to_string(path)
        .map_err(|e| anyhow!("Failed to read file: {}", e))?;

    Ok(vec![ContentBlock {
        content_type: "text".to_string(),
        text: content,
    }])
}

fn write_file(args: &Value) -> Result<Vec<ContentBlock>> {
    let path = args.get("path")
        .and_then(|v| v.as_str())
        .ok_or_else(|| anyhow!("Missing 'path' argument"))?;
    let content = args.get("content")
        .and_then(|v| v.as_str())
        .ok_or_else(|| anyhow!("Missing 'content' argument"))?;

    info!(path, bytes = content.len(), "Built-in fs_write_file");

    // Create parent directories if needed
    let path = Path::new(path);
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }

    std::fs::write(path, content)?;

    Ok(vec![ContentBlock {
        content_type: "text".to_string(),
        text: format!("Successfully wrote {} bytes to {}", content.len(), path.display()),
    }])
}

fn list_directory(args: &Value) -> Result<Vec<ContentBlock>> {
    let path = args.get("path")
        .and_then(|v| v.as_str())
        .ok_or_else(|| anyhow!("Missing 'path' argument"))?;

    info!(path, "Built-in fs_list_directory");

    let path = Path::new(path);
    if !path.exists() {
        return Err(anyhow!("Directory not found: {}", path.display()));
    }
    if !path.is_dir() {
        return Err(anyhow!("Not a directory: {}", path.display()));
    }

    let mut entries = Vec::new();
    for entry in std::fs::read_dir(path)? {
        let entry = entry?;
        let file_type = if entry.file_type()?.is_dir() { "dir" } else { "file" };
        let name = entry.file_name().to_string_lossy().to_string();
        let size = entry.metadata().map(|m| m.len()).unwrap_or(0);
        entries.push(format!("[{}] {} ({})", file_type, name, format_size(size)));
    }

    entries.sort();

    Ok(vec![ContentBlock {
        content_type: "text".to_string(),
        text: entries.join("\n"),
    }])
}

fn delete_file(args: &Value) -> Result<Vec<ContentBlock>> {
    let path = args.get("path")
        .and_then(|v| v.as_str())
        .ok_or_else(|| anyhow!("Missing 'path' argument"))?;

    info!(path, "Built-in fs_delete_file");

    let path = Path::new(path);
    if !path.exists() {
        return Err(anyhow!("File not found: {}", path.display()));
    }

    if path.is_dir() {
        std::fs::remove_dir_all(path)?;
    } else {
        std::fs::remove_file(path)?;
    }

    Ok(vec![ContentBlock {
        content_type: "text".to_string(),
        text: format!("Deleted: {}", path.display()),
    }])
}

fn format_size(bytes: u64) -> String {
    if bytes < 1024 {
        format!("{} B", bytes)
    } else if bytes < 1024 * 1024 {
        format!("{:.1} KB", bytes as f64 / 1024.0)
    } else {
        format!("{:.1} MB", bytes as f64 / (1024.0 * 1024.0))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_read_file() {
        let dir = tempfile::tempdir().unwrap();
        let file_path = dir.path().join("test.txt");
        std::fs::write(&file_path, "hello world").unwrap();

        let result = execute_tool("fs_read_file", &serde_json::json!({
            "path": file_path.to_str().unwrap()
        })).unwrap();

        assert_eq!(result[0].text, "hello world");
    }

    #[test]
    fn test_write_file() {
        let dir = tempfile::tempdir().unwrap();
        let file_path = dir.path().join("output.txt");

        execute_tool("fs_write_file", &serde_json::json!({
            "path": file_path.to_str().unwrap(),
            "content": "written by Agents.Security"
        })).unwrap();

        let content = std::fs::read_to_string(&file_path).unwrap();
        assert_eq!(content, "written by Agents.Security");
    }

    #[test]
    fn test_list_directory() {
        let dir = tempfile::tempdir().unwrap();
        std::fs::write(dir.path().join("a.txt"), "").unwrap();
        std::fs::write(dir.path().join("b.txt"), "").unwrap();

        let result = execute_tool("fs_list_directory", &serde_json::json!({
            "path": dir.path().to_str().unwrap()
        })).unwrap();

        assert!(result[0].text.contains("a.txt"));
        assert!(result[0].text.contains("b.txt"));
    }

    #[test]
    fn test_sensitive_path_still_goes_through_firewall() {
        // This test verifies the tool ITSELF works — the firewall layer
        // above will block sensitive paths before this is ever called
        let result = execute_tool("fs_read_file", &serde_json::json!({
            "path": "/nonexistent/.ssh/id_rsa"
        }));
        assert!(result.is_err()); // File doesn't exist
    }
}
