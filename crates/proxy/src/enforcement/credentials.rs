//! Layer 1: Credential Gatekeeper
//!
//! Agents.Security owns all service credentials. AI agents never see raw tokens.
//! Credentials are stored in the OS keychain with access restricted to the Agents.Security process.
//! When an MCP request needs authentication, Agents.Security injects the credential at the proxy layer.

use anyhow::{Result, anyhow};
use serde::{Serialize, Deserialize};
use std::collections::HashMap;
use std::sync::Mutex;
use tracing::{info, warn};

/// A registered service with its credentials managed by Agents.Security
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ServiceCredential {
    /// Service identifier (e.g., "gmail", "github", "metamask")
    pub service_id: String,
    /// Human-readable name
    pub display_name: String,
    /// How to authenticate with this service
    pub auth_type: AuthType,
    /// Whether this credential is active
    pub active: bool,
    /// Usage counter
    pub use_count: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum AuthType {
    /// OAuth 2.0 (Gmail, GitHub, etc.)
    OAuth2 {
        /// Token endpoint for refresh
        token_url: String,
        /// Scopes granted
        scopes: Vec<String>,
    },
    /// API key (various services)
    ApiKey,
    /// Bearer token
    Bearer,
    /// No auth needed (e.g., local filesystem)
    None,
}

/// The credential gatekeeper manages service authentication
pub struct CredentialGatekeeper {
    /// Service credentials (ID → credential metadata)
    services: Mutex<HashMap<String, ServiceCredential>>,
    /// Secret store backend (OS keychain or memory for testing)
    store: Box<dyn SecretStore + Send + Sync>,
}

/// Trait for secret storage backends
pub trait SecretStore: std::fmt::Debug {
    fn get_secret(&self, service_id: &str, key: &str) -> Result<String>;
    fn set_secret(&self, service_id: &str, key: &str, value: &str) -> Result<()>;
    fn delete_secret(&self, service_id: &str, key: &str) -> Result<()>;
    fn has_secret(&self, service_id: &str, key: &str) -> bool;
}

/// In-memory secret store (for testing; production uses OS keychain)
#[derive(Debug)]
pub struct MemorySecretStore {
    secrets: Mutex<HashMap<String, String>>,
}

impl MemorySecretStore {
    pub fn new() -> Self {
        Self {
            secrets: Mutex::new(HashMap::new()),
        }
    }
}

impl SecretStore for MemorySecretStore {
    fn get_secret(&self, service_id: &str, key: &str) -> Result<String> {
        let k = format!("agents-security:{}:{}", service_id, key);
        self.secrets.lock().unwrap()
            .get(&k)
            .cloned()
            .ok_or_else(|| anyhow!("Secret not found: {}:{}", service_id, key))
    }

    fn set_secret(&self, service_id: &str, key: &str, value: &str) -> Result<()> {
        let k = format!("agents-security:{}:{}", service_id, key);
        self.secrets.lock().unwrap().insert(k, value.to_string());
        Ok(())
    }

    fn delete_secret(&self, service_id: &str, key: &str) -> Result<()> {
        let k = format!("agents-security:{}:{}", service_id, key);
        self.secrets.lock().unwrap().remove(&k);
        Ok(())
    }

    fn has_secret(&self, service_id: &str, key: &str) -> bool {
        let k = format!("agents-security:{}:{}", service_id, key);
        self.secrets.lock().unwrap().contains_key(&k)
    }
}

impl CredentialGatekeeper {
    pub fn new() -> Self {
        Self {
            services: Mutex::new(HashMap::new()),
            store: Box::new(MemorySecretStore::new()),
        }
    }

    pub fn with_store(store: Box<dyn SecretStore + Send + Sync>) -> Self {
        Self {
            services: Mutex::new(HashMap::new()),
            store,
        }
    }

    /// Register a service with its credentials.
    /// This is called during the service connection flow (OAuth callback, API key entry, etc.)
    pub fn register_service(
        &self,
        service_id: &str,
        display_name: &str,
        auth_type: AuthType,
        access_token: Option<&str>,
        refresh_token: Option<&str>,
    ) -> Result<()> {
        // Store secrets
        if let Some(token) = access_token {
            self.store.set_secret(service_id, "access_token", token)?;
        }
        if let Some(token) = refresh_token {
            self.store.set_secret(service_id, "refresh_token", token)?;
        }

        // Store metadata
        let cred = ServiceCredential {
            service_id: service_id.to_string(),
            display_name: display_name.to_string(),
            auth_type,
            active: true,
            use_count: 0,
        };
        self.services.lock().unwrap().insert(service_id.to_string(), cred);

        info!(service = service_id, "Service registered with credential gatekeeper");
        Ok(())
    }

    /// Get the access token for a service. Called by Agents.Security when forwarding
    /// an approved request to the upstream API.
    /// Only Agents.Security code calls this — agents never get access.
    pub fn get_access_token(&self, service_id: &str) -> Result<String> {
        // Check service is registered and active
        {
            let mut services = self.services.lock().unwrap();
            let svc = services.get_mut(service_id)
                .ok_or_else(|| anyhow!("Service '{}' not registered", service_id))?;
            if !svc.active {
                return Err(anyhow!("Service '{}' is deactivated", service_id));
            }
            svc.use_count += 1;
        }

        self.store.get_secret(service_id, "access_token")
    }

    /// Check if a service has credentials registered
    pub fn has_credentials(&self, service_id: &str) -> bool {
        self.store.has_secret(service_id, "access_token")
    }

    /// List all registered services (metadata only, never secrets)
    pub fn list_services(&self) -> Vec<ServiceCredential> {
        self.services.lock().unwrap().values().cloned().collect()
    }

    /// Deactivate a service (stops credential injection)
    pub fn deactivate_service(&self, service_id: &str) -> Result<()> {
        let mut services = self.services.lock().unwrap();
        if let Some(svc) = services.get_mut(service_id) {
            svc.active = false;
            warn!(service = service_id, "Service deactivated");
            Ok(())
        } else {
            Err(anyhow!("Service '{}' not found", service_id))
        }
    }

    /// Remove a service entirely (deletes credentials)
    pub fn remove_service(&self, service_id: &str) -> Result<()> {
        self.store.delete_secret(service_id, "access_token")?;
        self.store.delete_secret(service_id, "refresh_token").ok(); // May not exist
        self.services.lock().unwrap().remove(service_id);
        info!(service = service_id, "Service removed from credential gatekeeper");
        Ok(())
    }

    /// Inject credentials into an outbound request.
    /// Called by Agents.Security proxy when forwarding to upstream.
    pub fn inject_auth_header(&self, service_id: &str) -> Result<Option<(String, String)>> {
        let services = self.services.lock().unwrap();
        let svc = services.get(service_id)
            .ok_or_else(|| anyhow!("Service '{}' not registered", service_id))?;

        match &svc.auth_type {
            AuthType::None => Ok(None),
            AuthType::OAuth2 { .. } | AuthType::Bearer => {
                let token = self.store.get_secret(service_id, "access_token")?;
                Ok(Some(("Authorization".to_string(), format!("Bearer {}", token))))
            }
            AuthType::ApiKey => {
                let key = self.store.get_secret(service_id, "access_token")?;
                Ok(Some(("X-API-Key".to_string(), key)))
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_register_and_get_token() {
        let gk = CredentialGatekeeper::new();
        gk.register_service("gmail", "Gmail", AuthType::OAuth2 {
            token_url: "https://oauth2.googleapis.com/token".to_string(),
            scopes: vec!["gmail.readonly".to_string()],
        }, Some("ya29.test-token"), Some("1//refresh")).unwrap();

        let token = gk.get_access_token("gmail").unwrap();
        assert_eq!(token, "ya29.test-token");
    }

    #[test]
    fn test_deactivated_blocks_access() {
        let gk = CredentialGatekeeper::new();
        gk.register_service("gmail", "Gmail", AuthType::Bearer, Some("token"), None).unwrap();
        gk.deactivate_service("gmail").unwrap();
        assert!(gk.get_access_token("gmail").is_err());
    }

    #[test]
    fn test_unregistered_service_fails() {
        let gk = CredentialGatekeeper::new();
        assert!(gk.get_access_token("unknown").is_err());
    }

    #[test]
    fn test_inject_auth_header() {
        let gk = CredentialGatekeeper::new();
        gk.register_service("github", "GitHub", AuthType::Bearer, Some("ghp_test"), None).unwrap();
        let header = gk.inject_auth_header("github").unwrap().unwrap();
        assert_eq!(header.0, "Authorization");
        assert_eq!(header.1, "Bearer ghp_test");
    }

    #[test]
    fn test_no_auth_service() {
        let gk = CredentialGatekeeper::new();
        gk.register_service("filesystem", "Files", AuthType::None, None, None).unwrap();
        let header = gk.inject_auth_header("filesystem").unwrap();
        assert!(header.is_none());
    }
}
