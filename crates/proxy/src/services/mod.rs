//! Service adapters — the hybrid MCP model.
//!
//! AEGIS exposes services to AI agents via two modes:
//! 1. Built-in adapters: AEGIS implements tool interfaces directly, calling APIs itself
//! 2. Sandboxed wrappers: Third-party MCP servers run as sandboxed child processes
//!
//! In both cases, credentials are owned by AEGIS and injected at call time.

pub mod registry;
pub mod builtin_fs;
pub mod wrapped;
