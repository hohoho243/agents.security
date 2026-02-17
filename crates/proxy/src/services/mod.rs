//! Service adapters — the hybrid MCP model.
//!
//! Agents.Security exposes services to AI agents via two modes:
//! 1. Built-in adapters: Agents.Security implements tool interfaces directly, calling APIs itself
//! 2. Sandboxed wrappers: Third-party MCP servers run as sandboxed child processes
//!
//! In both cases, credentials are owned by Agents.Security and injected at call time.

pub mod registry;
pub mod builtin_fs;
pub mod wrapped;
