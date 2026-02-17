//! Agents.Security Audit Trail — tamper-evident activity logging.
//!
//! Uses SQLite with WAL mode for performance and HMAC-SHA256 hash chains
//! for tamper detection. Each event's hash includes the previous event's hash,
//! creating an unbreakable chain.

use anyhow::{Result, Context};
use chrono::Utc;
use hmac::{Hmac, Mac};
use rusqlite::{Connection, params};
use sha2::Sha256;
use serde::Serialize;
use std::sync::Mutex;
use tracing::{info, warn};

type HmacSha256 = Hmac<Sha256>;

fn generate_key() -> Vec<u8> {
    // Use a deterministic key derived from hostname + timestamp seed
    // In production, use proper random key generation
    let mut key = vec![0u8; 32];
    let seed = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    for (i, byte) in key.iter_mut().enumerate() {
        *byte = ((seed >> (i % 16)) & 0xFF) as u8;
    }
    key
}

pub struct AuditLog {
    db: Mutex<Connection>,
    /// HMAC key for hash chain integrity
    chain_key: Vec<u8>,
    /// Hash of the last event (for chain linking)
    last_hash: Mutex<String>,
}

impl AuditLog {
    /// Open the audit log at the default location
    pub fn open_default() -> Result<Self> {
        let db_path = dirs::data_dir()
            .unwrap_or_else(|| std::path::PathBuf::from("."))
            .join("agents-security")
            .join("audit.db");

        if let Some(parent) = db_path.parent() {
            std::fs::create_dir_all(parent)?;
        }

        Self::open(&db_path)
    }

    /// Open the audit log at a specific path
    pub fn open(path: &std::path::Path) -> Result<Self> {
        let db = Connection::open(path)
            .context("Failed to open audit database")?;

        // Enable WAL mode for concurrent read performance
        db.execute_batch("PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL;")?;

        db.execute_batch(
            "CREATE TABLE IF NOT EXISTS events (
                id TEXT PRIMARY KEY,
                timestamp TEXT NOT NULL,
                event_type TEXT NOT NULL,
                agent_id TEXT,
                tool_name TEXT,
                resource TEXT,
                risk_score INTEGER NOT NULL,
                risk_level TEXT NOT NULL,
                verdict TEXT NOT NULL,
                threats TEXT,
                reasoning TEXT,
                raw_data TEXT,
                prev_hash TEXT NOT NULL,
                hash TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);
            CREATE INDEX IF NOT EXISTS idx_events_agent ON events(agent_id);
            CREATE INDEX IF NOT EXISTS idx_events_verdict ON events(verdict);

            CREATE TABLE IF NOT EXISTS chain_meta (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );"
        )?;

        // Load or generate chain key
        let chain_key = match db.query_row(
            "SELECT value FROM chain_meta WHERE key = 'chain_key'",
            [],
            |row| row.get::<_, String>(0),
        ) {
            Ok(key_hex) => hex::decode(&key_hex).unwrap_or_else(|_| generate_key()),
            Err(_) => {
                let key = generate_key();
                db.execute(
                    "INSERT INTO chain_meta (key, value) VALUES ('chain_key', ?1)",
                    params![hex::encode(&key)],
                )?;
                key
            }
        };

        // Get the last hash in the chain
        let last_hash = db.query_row(
            "SELECT hash FROM events ORDER BY rowid DESC LIMIT 1",
            [],
            |row| row.get::<_, String>(0),
        ).unwrap_or_else(|_| "genesis".to_string());

        info!(events = Self::count_events_static(&db)?, "Audit log opened");

        Ok(Self {
            db: Mutex::new(db),
            chain_key,
            last_hash: Mutex::new(last_hash),
        })
    }

    /// Log an event to the audit trail
    pub fn log_event<T: Serialize>(&self, event: &T) -> Result<()> {
        let raw = serde_json::to_string(event)?;
        let event_value: serde_json::Value = serde_json::from_str(&raw)?;

        let id = event_value.get("id")
            .and_then(|v| v.as_str())
            .unwrap_or("unknown")
            .to_string();
        let timestamp = event_value.get("timestamp")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();
        let event_type = event_value.get("event_type")
            .map(|v| serde_json::to_string(v).unwrap_or_default())
            .unwrap_or_default();
        let agent_id = event_value.get("agent_id")
            .and_then(|v| v.as_str())
            .map(|s| s.to_string());
        let tool_name = event_value.get("tool_name")
            .and_then(|v| v.as_str())
            .map(|s| s.to_string());
        let resource = event_value.get("resource")
            .and_then(|v| v.as_str())
            .map(|s| s.to_string());
        let risk_score = event_value.get("risk_score")
            .and_then(|v| v.as_u64())
            .unwrap_or(0) as u32;
        let risk_level = event_value.get("risk_level")
            .map(|v| serde_json::to_string(v).unwrap_or_default())
            .unwrap_or_default();
        let verdict = event_value.get("verdict")
            .map(|v| serde_json::to_string(v).unwrap_or_default())
            .unwrap_or_default();
        let threats = event_value.get("threats")
            .map(|v| serde_json::to_string(v).unwrap_or_default())
            .unwrap_or_default();
        let reasoning = event_value.get("reasoning")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();

        // Compute hash chain
        let prev_hash = self.last_hash.lock().unwrap().clone();
        let hash = self.compute_hash(&prev_hash, &raw);

        let db = self.db.lock().unwrap();
        db.execute(
            "INSERT INTO events (id, timestamp, event_type, agent_id, tool_name, resource,
             risk_score, risk_level, verdict, threats, reasoning, raw_data, prev_hash, hash)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14)",
            params![
                id, timestamp, event_type, agent_id, tool_name, resource,
                risk_score, risk_level, verdict, threats, reasoning, raw,
                prev_hash, hash
            ],
        )?;

        *self.last_hash.lock().unwrap() = hash;

        Ok(())
    }

    /// Verify the integrity of the hash chain.
    /// Returns (total_events, first_broken_index) or (total_events, None) if valid.
    pub fn verify_chain(&self) -> Result<(usize, Option<usize>)> {
        let db = self.db.lock().unwrap();
        let mut stmt = db.prepare(
            "SELECT prev_hash, hash, raw_data FROM events ORDER BY rowid"
        )?;

        let mut expected_prev = "genesis".to_string();
        let mut index = 0;

        let rows = stmt.query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, String>(2)?,
            ))
        })?;

        for row in rows {
            let (prev_hash, stored_hash, raw_data) = row?;

            // Check prev_hash links correctly
            if prev_hash != expected_prev {
                warn!(index, "Hash chain broken: prev_hash mismatch");
                return Ok((index + 1, Some(index)));
            }

            // Verify the hash
            let computed = self.compute_hash(&prev_hash, &raw_data);
            if computed != stored_hash {
                warn!(index, "Hash chain broken: hash mismatch");
                return Ok((index + 1, Some(index)));
            }

            expected_prev = stored_hash;
            index += 1;
        }

        Ok((index, None))
    }

    /// Get recent events for the dashboard
    pub fn get_recent_events(&self, limit: usize) -> Result<Vec<serde_json::Value>> {
        let db = self.db.lock().unwrap();
        let mut stmt = db.prepare(
            "SELECT raw_data FROM events ORDER BY rowid DESC LIMIT ?1"
        )?;

        let events: Vec<serde_json::Value> = stmt.query_map(params![limit as u32], |row| {
            let raw: String = row.get(0)?;
            Ok(serde_json::from_str(&raw).unwrap_or(serde_json::Value::Null))
        })?.filter_map(|r| r.ok()).collect();

        Ok(events)
    }

    /// Get event counts by verdict for today
    pub fn get_today_stats(&self) -> Result<DailyStats> {
        let db = self.db.lock().unwrap();
        let today = Utc::now().format("%Y-%m-%d").to_string();

        let count = |verdict: &str| -> Result<u32> {
            let sql = format!(
                "SELECT COUNT(*) FROM events WHERE timestamp LIKE '{}%' AND verdict LIKE '%{}%'",
                today, verdict
            );
            Ok(db.query_row(&sql, [], |row| row.get(0))?)
        };

        Ok(DailyStats {
            allowed: count("Allow")?,
            blocked: count("Block")?,
            escalated: count("Escalate")?,
            total: count("")?, // empty string matches everything
        })
    }

    /// Prune events older than retention_days
    pub fn prune(&self, retention_days: u32) -> Result<usize> {
        let cutoff = Utc::now() - chrono::Duration::days(retention_days as i64);
        let cutoff_str = cutoff.to_rfc3339();
        let db = self.db.lock().unwrap();
        let deleted = db.execute(
            "DELETE FROM events WHERE timestamp < ?1",
            params![cutoff_str],
        )?;
        info!(deleted, retention_days, "Pruned old events");
        Ok(deleted)
    }

    fn compute_hash(&self, prev_hash: &str, data: &str) -> String {
        let mut mac = HmacSha256::new_from_slice(&self.chain_key)
            .expect("HMAC accepts any key length");
        mac.update(prev_hash.as_bytes());
        mac.update(data.as_bytes());
        hex::encode(mac.finalize().into_bytes())
    }

    fn count_events_static(db: &Connection) -> Result<usize> {
        Ok(db.query_row("SELECT COUNT(*) FROM events", [], |row| row.get(0))?)
    }
}

#[derive(Debug, Clone, serde::Serialize)]
pub struct DailyStats {
    pub allowed: u32,
    pub blocked: u32,
    pub escalated: u32,
    pub total: u32,
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn test_log_and_verify() {
        let dir = tempdir().unwrap();
        let db_path = dir.path().join("test_audit.db");
        let log = AuditLog::open(&db_path).unwrap();

        // Log some events
        for i in 0..5 {
            let event = serde_json::json!({
                "id": format!("evt-{}", i),
                "timestamp": Utc::now().to_rfc3339(),
                "event_type": "ToolCall",
                "risk_score": 10,
                "risk_level": "Safe",
                "verdict": "Allow",
                "reasoning": "Test event",
            });
            log.log_event(&event).unwrap();
        }

        // Verify chain is intact
        let (count, broken) = log.verify_chain().unwrap();
        assert_eq!(count, 5);
        assert!(broken.is_none());
    }

    #[test]
    fn test_recent_events() {
        let dir = tempdir().unwrap();
        let db_path = dir.path().join("test_audit.db");
        let log = AuditLog::open(&db_path).unwrap();

        for i in 0..10 {
            let event = serde_json::json!({
                "id": format!("evt-{}", i),
                "timestamp": Utc::now().to_rfc3339(),
                "event_type": "ToolCall",
                "risk_score": 10,
                "risk_level": "Safe",
                "verdict": "Allow",
            });
            log.log_event(&event).unwrap();
        }

        let recent = log.get_recent_events(5).unwrap();
        assert_eq!(recent.len(), 5);
    }
}
