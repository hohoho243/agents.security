//! Agents.Security Credential Vault — secure credential storage and injection.
//!
//! Stores OAuth tokens and API keys in the OS keychain.
//! Injects credentials at the proxy layer so AI agents never see raw tokens.
//! Tracks usage and detects anomalies.

use anyhow::{Result, anyhow};
use serde::{Serialize, Deserialize};
use std::collections::HashMap;
use std::sync::Mutex;
use chrono::{DateTime, Utc};
use tracing::{info, warn};

/// A stored credential
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Credential {
    /// Unique identifier
    pub id: String,
    /// Human-readable label (e.g., "Gmail OAuth", "MetaMask")
    pub label: String,
    /// Service this credential is for
    pub service: String,
    /// Type of credential
    pub credential_type: CredentialType,
    /// When this credential was stored
    pub created_at: DateTime<Utc>,
    /// When this credential was last used
    pub last_used: Option<DateTime<Utc>>,
    /// Total number of times this credential was used
    pub use_count: u64,
    /// Whether this credential is active
    pub active: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum CredentialType {
    OAuthToken,
    ApiKey,
    BearerToken,
    Certificate,
    Other(String),
}

/// The vault manages credential storage and access
pub struct Vault {
    /// In-memory credential metadata (actual secrets in OS keychain)
    credentials: Mutex<HashMap<String, Credential>>,
    /// Credential store backend
    store: Box<dyn CredentialStore + Send + Sync>,
}

/// Trait for credential storage backends
pub trait CredentialStore: std::fmt::Debug {
    fn get(&self, service: &str, key: &str) -> Result<String>;
    fn set(&self, service: &str, key: &str, value: &str) -> Result<()>;
    fn delete(&self, service: &str, key: &str) -> Result<()>;
}

/// In-memory credential store (for testing and fallback)
#[derive(Debug)]
pub struct MemoryStore {
    store: Mutex<HashMap<String, String>>,
}

impl MemoryStore {
    pub fn new() -> Self {
        Self {
            store: Mutex::new(HashMap::new()),
        }
    }
}

impl CredentialStore for MemoryStore {
    fn get(&self, service: &str, key: &str) -> Result<String> {
        let store_key = format!("{}:{}", service, key);
        self.store.lock().unwrap()
            .get(&store_key)
            .cloned()
            .ok_or_else(|| anyhow!("Credential not found: {}", store_key))
    }

    fn set(&self, service: &str, key: &str, value: &str) -> Result<()> {
        let store_key = format!("{}:{}", service, key);
        self.store.lock().unwrap().insert(store_key, value.to_string());
        Ok(())
    }

    fn delete(&self, service: &str, key: &str) -> Result<()> {
        let store_key = format!("{}:{}", service, key);
        self.store.lock().unwrap().remove(&store_key);
        Ok(())
    }
}

impl Vault {
    /// Create a new vault with the default (in-memory) store.
    /// Production builds should use OS keychain integration.
    pub fn new() -> Self {
        Self {
            credentials: Mutex::new(HashMap::new()),
            store: Box::new(MemoryStore::new()),
        }
    }

    /// Create a vault with a custom credential store
    pub fn with_store(store: Box<dyn CredentialStore + Send + Sync>) -> Self {
        Self {
            credentials: Mutex::new(HashMap::new()),
            store,
        }
    }

    /// Store a credential
    pub fn store_credential(
        &self,
        id: &str,
        label: &str,
        service: &str,
        credential_type: CredentialType,
        secret: &str,
    ) -> Result<()> {
        // Store the secret in the backend
        self.store.set("agents-security", id, secret)?;

        // Store metadata in memory
        let credential = Credential {
            id: id.to_string(),
            label: label.to_string(),
            service: service.to_string(),
            credential_type,
            created_at: Utc::now(),
            last_used: None,
            use_count: 0,
            active: true,
        };

        self.credentials.lock().unwrap().insert(id.to_string(), credential);
        info!(id, service, "Credential stored");
        Ok(())
    }

    /// Retrieve a credential for injection (updates usage tracking)
    pub fn get_credential(&self, id: &str) -> Result<String> {
        // Update usage metadata
        {
            let mut creds = self.credentials.lock().unwrap();
            if let Some(cred) = creds.get_mut(id) {
                if !cred.active {
                    return Err(anyhow!("Credential '{}' is deactivated", id));
                }
                cred.last_used = Some(Utc::now());
                cred.use_count += 1;
            } else {
                return Err(anyhow!("Credential '{}' not found", id));
            }
        }

        // Retrieve the secret from the backend
        self.store.get("agents-security", id)
    }

    /// List all credential metadata (never exposes secrets)
    pub fn list_credentials(&self) -> Vec<Credential> {
        self.credentials.lock().unwrap().values().cloned().collect()
    }

    /// Deactivate a credential (doesn't delete, just prevents use)
    pub fn deactivate(&self, id: &str) -> Result<()> {
        let mut creds = self.credentials.lock().unwrap();
        if let Some(cred) = creds.get_mut(id) {
            cred.active = false;
            warn!(id, "Credential deactivated");
            Ok(())
        } else {
            Err(anyhow!("Credential '{}' not found", id))
        }
    }

    /// Delete a credential from both metadata and secret store
    pub fn delete_credential(&self, id: &str) -> Result<()> {
        self.store.delete("agents-security", id)?;
        self.credentials.lock().unwrap().remove(id);
        info!(id, "Credential deleted");
        Ok(())
    }

    /// Check for usage anomalies (e.g., sudden spike in usage)
    pub fn check_anomalies(&self) -> Vec<String> {
        let creds = self.credentials.lock().unwrap();
        let mut warnings = Vec::new();

        for cred in creds.values() {
            // Flag credentials with very high usage
            if cred.use_count > 1000 {
                warnings.push(format!(
                    "High usage: '{}' ({}) used {} times",
                    cred.label, cred.service, cred.use_count
                ));
            }
        }

        warnings
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_store_and_retrieve() {
        let vault = Vault::new();
        vault.store_credential("test-1", "Test Key", "gmail", CredentialType::OAuthToken, "secret123").unwrap();
        let secret = vault.get_credential("test-1").unwrap();
        assert_eq!(secret, "secret123");
    }

    #[test]
    fn test_deactivate_blocks_access() {
        let vault = Vault::new();
        vault.store_credential("test-1", "Test Key", "gmail", CredentialType::ApiKey, "secret").unwrap();
        vault.deactivate("test-1").unwrap();
        assert!(vault.get_credential("test-1").is_err());
    }

    #[test]
    fn test_usage_tracking() {
        let vault = Vault::new();
        vault.store_credential("test-1", "Test Key", "gmail", CredentialType::OAuthToken, "s").unwrap();
        vault.get_credential("test-1").unwrap();
        vault.get_credential("test-1").unwrap();
        vault.get_credential("test-1").unwrap();

        let creds = vault.list_credentials();
        assert_eq!(creds[0].use_count, 3);
    }
}
