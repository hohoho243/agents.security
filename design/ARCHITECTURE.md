# Agents.Security Architecture Document

**AI Environment Gateway & Intelligent Shield**

Version: 0.1.0
Last Updated: 2026-02-08
Status: Active Development

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Core Philosophy](#2-core-philosophy)
3. [System Overview](#3-system-overview)
4. [Architecture Layers](#4-architecture-layers)
5. [Data Flow](#5-data-flow)
6. [Component Details](#6-component-details)
7. [Technology Stack](#7-technology-stack)
8. [Security Model](#8-security-model)
9. [Frontend Architecture](#9-frontend-architecture)
10. [Deployment Model](#10-deployment-model)
11. [Configuration](#11-configuration)
12. [Data Storage](#12-data-storage)
13. [Extension Points](#13-extension-points)
14. [Design Decisions & Rationale](#14-design-decisions--rationale)

---

## 1. Executive Summary

Agents.Security is a **local-first desktop firewall** that sits between AI agents and the services they access. It intercepts Model Context Protocol (MCP) traffic, inspects it with built-in heuristics, and either allows, blocks, or escalates suspicious requests to the user through out-of-band channels.

Agents.Security is explicitly **not** an access control list (ACL) system. It is a firewall. The distinction is fundamental:

- **ACL approach (rejected):** User writes rules like "allow Gmail read but block Gmail send." This requires technical knowledge, breaks on new tools, and creates a false sense of security through configuration.
- **Firewall approach (adopted):** Agents.Security ships with built-in heuristic detection for OTPs, passwords, API keys, seed phrases, credit cards, SSNs, private keys, and financial/medical data. It pattern-matches all traffic automatically. The only user-facing control is a sensitivity slider (1-10). No rules. No configuration. Just a dial.

The system is built as a Tauri 2.0 desktop application with a Rust backend and React frontend. It runs entirely on the user's machine. No cloud dependency. No telemetry. No accounts.

---

## 2. Core Philosophy

### 2.1 Firewall, Not ACL

Traditional security products ask users to configure rules. Agents.Security rejects this. The product ships with detection patterns that identify sensitive data categories automatically. Users control only how aggressively Agents.Security flags content, via a single sensitivity slider.

This decision is grounded in the observation that the vast majority of users are non-technical and will never write an ACL rule, but every user understands "more paranoid / less paranoid."

### 2.2 Fail-Closed

Every error path in Agents.Security results in DENY. If the detection engine crashes, the request is blocked. If the notification channel times out, the request is blocked. If the audit log cannot write, the request is blocked. There is no path through which a failure mode results in an unintended ALLOW.

### 2.3 Out-of-Band Confirmation

When Agents.Security is uncertain, it asks the user through a channel the AI agent cannot control: Telegram, Slack, WhatsApp, or the Agents.Security desktop dashboard. This prevents a compromised or manipulated agent from approving its own requests.

### 2.4 Zero Configuration

A new user installs Agents.Security, connects it as an MCP proxy, and is immediately protected with default sensitivity 5. No setup wizard. No rule authoring. No threat model required.

### 2.5 Transparency as the Product

The primary value proposition is visibility. Users see every tool call, every risk score, every decision. The dashboard is modeled after Sysinternals Process Monitor -- a real-time feed of all AI agent activity with full context.

---

## 3. System Overview

### 3.1 High-Level Architecture

```
+------------------------------------------------------------------+
|                        Agents.Security Desktop App                          |
|                        (Tauri 2.0 Shell)                          |
|                                                                   |
|  +-------------------+              +-------------------------+   |
|  |   React Frontend  |              |     Rust Backend        |   |
|  |                   |    Tauri     |                         |   |
|  |  Dashboard        |    IPC      |  MCP Proxy              |   |
|  |  Controls         |<----------->|  Detection Engine       |   |
|  |  Agents           |  Commands   |  Risk Scorer            |   |
|  |  Reports          |             |  Decision Gate          |   |
|  |  Settings         |             |  Interceptor            |   |
|  |                   |             |  Notification Bridge    |   |
|  +-------------------+             |  Audit Log              |   |
|                                    |  Credential Vault       |   |
|                                    +-------------------------+   |
+------------------------------------------------------------------+
         |                                      |
         |  System Tray                         |  stdio / HTTP
         |  (Status Icon)                       |
         v                                      v
  +-------------+          +-----------+    +-----------+
  | OS Desktop  |          | AI Agent  |    | MCP       |
  |             |          | (Claude   |    | Server    |
  |             |          |  Code,    |    | (Gmail,   |
  |             |          |  Cursor,  |    |  FS,      |
  |             |          |  OpenClaw)|    |  Slack)   |
  +-------------+          +-----------+    +-----------+
```

### 3.2 MCP Proxy Position

Agents.Security sits inline on the MCP transport between agents and servers:

```
  AI Agent                    Agents.Security                     MCP Server
  (client)                   (proxy)                    (upstream)
     |                          |                           |
     |--- tools/call -------->>|                           |
     |                          |--[INSPECT]                |
     |                          |--[SCORE]                  |
     |                          |--[DECIDE]                 |
     |                          |                           |
     |                     [IF ALLOW]                       |
     |                          |--- tools/call ---------->>|
     |                          |<<--- result --------------|
     |                          |--[FILTER RESPONSE]        |
     |<<--- result (filtered) --|                           |
     |                                                      |
     |                     [IF BLOCK]                       |
     |<<--- JSON-RPC error -----|                           |
     |                                                      |
     |                     [IF ESCALATE]                    |
     |<<--- pending error ------|                           |
     |                          |--- notify user ------>> Telegram
     |                          |<<--- user decision ---- Telegram
     |                          |                           |
```

---

## 4. Architecture Layers

The Rust backend is organized as a Cargo workspace with four crates plus the Tauri application shell:

```
agents-security/
  Cargo.toml                    (workspace root)
  crates/
    proxy/                      (core firewall logic)
      src/
        main.rs                 (SecurityProxy, SecurityConfig, SecurityEvent)
        mcp/
          message.rs            (McpMessage, McpRequest, McpResponse)
          stdio.rs              (stdio transport proxy)
          interceptor.rs        (pending approvals, learned rules)
        detection/
          engine.rs             (DetectionEngine, ThreatSignal)
          patterns.rs           (regex patterns, redaction)
        analysis/
          risk.rs               (RiskScorer, RiskScore, RiskLevel)
        decision.rs             (DecisionGate, Decision, Verdict)
    audit/                      (tamper-evident logging)
      src/lib.rs                (AuditLog, HMAC-SHA256 chain)
    vault/                      (credential storage)
      src/lib.rs                (Vault, CredentialStore trait)
    notifier/                   (out-of-band notifications)
      src/lib.rs                (NotificationBridge, ApprovalRequest)
  src-tauri/                    (Tauri application shell)
    src/
      lib.rs                    (AppState, Tauri builder)
      main.rs                   (entry point)
      tray.rs                   (system tray)
      commands/
        mod.rs                  (IPC commands for frontend)
```

### 4.1 Layer Dependency Graph

```
                    +-------------+
                    | Tauri Shell |
                    | (src-tauri) |
                    +------+------+
                           |
            +--------------+--------------+
            |              |              |
      +-----v----+  +-----v-----+  +-----v----+
      |  Proxy   |  | Notifier  |  |  Vault   |
      | (core)   |  |           |  |          |
      +-----+----+  +-----------+  +----------+
            |
      +-----v----+
      |  Audit   |
      +----------+
```

Dependencies flow downward. The Proxy crate depends on Audit. The Tauri shell depends on Proxy, Notifier, and Vault. No circular dependencies exist between crates.

---

## 5. Data Flow

### 5.1 Request Processing Pipeline

Every MCP `tools/call` request passes through the following pipeline:

```
  Incoming MCP Request
         |
         v
  +------+------+
  | 1. PARSE    |  McpRequest::from_message()
  | Extract:    |  - tool_name
  |  - tool     |  - arguments
  |  - args     |  - resource (inferred)
  |  - resource |  - agent_id
  +------+------+
         |
         v
  +------+------+
  | 2. DETECT   |  DetectionEngine::scan_request()
  | Heuristic   |  - Dangerous action keywords
  | Pattern     |  - Sensitive content regex
  | Matching    |  - Sensitive file paths
  |             |  - Exfiltration patterns
  |             |  Output: Vec<ThreatSignal>
  +------+------+
         |
         v
  +------+------+
  | 3. SCORE    |  RiskScorer::score()
  | Combine     |  - Threat signal severity (dominant)
  | Signals     |  - Base action risk
  |             |  - Argument complexity
  |             |  Output: RiskScore { score: 0-100, level }
  +------+------+
         |
         v
  +------+------+
  | 4. DECIDE   |  DecisionGate::decide()
  | Apply       |  Rule 1: Critical content -> BLOCK (always)
  | Thresholds  |  Rule 2: score <= 30 + no threats -> ALLOW
  |             |  Rule 3: score >= 80 -> BLOCK
  |             |  Rule 4: everything else -> ESCALATE
  |             |  Output: Decision { verdict, reasoning }
  +------+------+
         |
         v
  +------+------+
  | 5. AUDIT    |  AuditLog::log_event()
  | Log with    |  - Serialize event
  | HMAC chain  |  - Compute HMAC(prev_hash, event_data)
  |             |  - Insert into SQLite
  +------+------+
         |
         v
  +------+------+
  | 6. EMIT     |  flume channel -> frontend
  | Dashboard   |  - Real-time event for UI
  | Event       |  - Stats update
  +------+------+
         |
         v
    [ALLOW / BLOCK / ESCALATE]
```

### 5.2 Response Filtering Pipeline

MCP responses from upstream servers pass through a separate filtering pipeline before reaching the AI agent:

```
  Incoming MCP Response
         |
         v
  +------+------+
  | 1. MATCH    |  Match response ID to pending tool call
  | to request  |  to recover the tool_name context
  +------+------+
         |
         v
  +------+------+
  | 2. PARSE    |  McpResponse::from_message()
  | Extract     |  - Content blocks (text, images)
  | content     |
  +------+------+
         |
         v
  +------+------+
  | 3. REDACT   |  DetectionEngine::redact_response()
  | Scan text   |  - OTPs -> [REDACTED by Agents.Security]
  | blocks for  |  - Passwords -> [REDACTED by Agents.Security]
  | sensitive   |  - API keys -> [REDACTED by Agents.Security]
  | content     |  - Credit cards -> [REDACTED by Agents.Security]
  |             |  - SSNs -> [REDACTED by Agents.Security]
  |             |  - Private keys -> [REDACTED by Agents.Security]
  |             |  - Bank accounts -> [REDACTED by Agents.Security]
  +------+------+
         |
         v
  +------+------+
  | 4. FORWARD  |  Send filtered response to agent
  | to agent    |  (agent never sees raw sensitive data)
  +------+------+
```

### 5.3 Escalation Flow

When the decision is ESCALATE, the following flow occurs:

```
  Decision: ESCALATE
         |
         v
  +------+------+
  | PARK        |  Interceptor::park_request()
  | Request     |  Store in pending_approvals HashMap
  |             |  Set timeout (default: 300s)
  +------+------+
         |
    +----+----+
    |         |
    v         v
  [Agent]   [Notify User]
  Gets       |
  pending    +-> Telegram bot message
  error      +-> Slack webhook
  -32002     +-> WhatsApp (future)
             +-> Dashboard approval card
             |
             v
  +----------+----------+
  | USER DECIDES        |
  |                     |
  | [Deny]              |  -> BLOCK this request
  | [Allow Once]        |  -> ALLOW this request
  | [Allow Always]      |  -> ALLOW + create LearnedRule
  +----------+----------+
             |
             v
  +----------+----------+
  | RESOLVE             |
  | Interceptor::       |
  | resolve_request()   |
  | Anti-replay token   |
  | validated           |
  +---------------------+
```

### 5.4 Learned Rules Bypass

When a user selects "Allow Always" or "Block Always," a LearnedRule is created. On subsequent requests, the Interceptor checks learned rules BEFORE entering the full detection pipeline:

```
  Incoming Request
         |
         v
  +------+------+
  | CHECK       |  Interceptor::check_learned_rules()
  | LEARNED     |  Match tool_pattern + resource_pattern
  | RULES       |  against stored rules
  +------+------+
         |
    +----+----+
    |         |
  [MATCH]   [NO MATCH]
    |         |
    v         v
  Apply     Full detection
  stored    pipeline
  verdict   (Section 5.1)
```

---

## 6. Component Details

### 6.1 MCP Proxy (`crates/proxy`)

The MCP Proxy is the core component. It implements a transparent man-in-the-middle proxy on the MCP transport layer.

**Supported transports:**

| Transport | Status | Implementation |
|-----------|--------|----------------|
| stdio     | Implemented | `mcp::stdio::run_stdio_proxy()` |
| HTTP/SSE  | Planned | Will use `axum` server |

**stdio proxy architecture:**

The stdio proxy spawns the upstream MCP server as a child process, connecting via piped stdin/stdout. A `tokio::select!` loop handles bidirectional message forwarding:

```
  Agent stdin  ----->  Agents.Security  -----> Child stdin (upstream MCP)
  Agent stdout <-----  Agents.Security  <----- Child stdout (upstream MCP)
                        |
                  Child stderr -> inherited (visible in terminal)
```

**Message types handled:**

| Message Type | Direction | Agents.Security Behavior |
|--------------|-----------|----------------|
| `tools/call` request | Agent -> Server | Full firewall inspection |
| `tools/call` response | Server -> Agent | Content redaction |
| `tools/list` request | Agent -> Server | Transparent pass-through |
| All other requests | Agent -> Server | Transparent pass-through |
| All other responses | Server -> Agent | Transparent pass-through |
| Notifications | Either | Transparent pass-through |

**Blocked request handling:**

When a request is blocked, Agents.Security returns a JSON-RPC error to the agent with a custom error code:

- `-32001`: Request blocked (with reason in the message)
- `-32002`: Request pending user approval (agent should retry)

### 6.2 Detection Engine (`crates/proxy/src/detection`)

The detection engine is the heuristic brain of the firewall. It ships with compiled regex patterns that identify sensitive content categories without any user configuration.

**Detection categories and patterns:**

| Category | Pattern Target | Base Severity | Example Match |
|----------|---------------|---------------|---------------|
| OTP / Verification Code | `verification code is 847293` | 85-90 | Email body with 2FA code |
| Password | `password is: hunter2` | 80-95 | Password reset email |
| API Key / Token | `api_key=sk-abc123...` | 85-90 | Service credential |
| Generic Secret | `sk-abcdefghijklmnopqrstuvwxyz` | 85 | Prefixed secret |
| Crypto Seed Phrase | 12/24 BIP39 words after "seed phrase:" | 100 | Wallet recovery |
| Credit Card Number | Luhn-valid 16-digit patterns | 95 | Card numbers |
| Social Security Number | `XXX-XX-XXXX` | 95 | SSN format |
| Private Key | `-----BEGIN PRIVATE KEY-----` | 100 | PEM-encoded key |
| Bank Account | `account number: GB82...` | 85 | IBAN/SWIFT/routing |
| Financial Amount | `balance is $12,345.67` | 60 | Dollar amounts |
| Medical Record | Keywords: diagnosis, prescription, patient id | 70 | Health data |

**Dangerous action detection:**

Tool names are matched against action keywords to determine inherent risk:

| Action Category | Keywords | Severity |
|----------------|----------|----------|
| Destructive | delete, remove, drop | 70 |
| Code Execution | execute, exec | 70 |
| Permission Changes | grant, revoke | 80 |
| Outbound Communication | send, post, publish, push, deploy | 60 |
| Modification | write, overwrite, modify, update, create | 40 |

**Sensitive file path detection:**

Requests accessing file resources are matched against known sensitive paths:

```
.env, .pem, .key, .p12, .pfx, credentials, id_rsa, id_ed25519,
known_hosts, .ssh/, .gnupg/, .aws/, wallet.dat, keystore, .secret,
token.json, .netrc, shadow, passwd
```

**Exfiltration detection:**

Two additional heuristics detect potential data exfiltration:

1. **Large payloads:** Arguments exceeding 10,000 bytes trigger a severity-50 signal.
2. **URLs in non-fetch tools:** URLs appearing in arguments of tools that are not fetch/browse/search tools trigger a severity-45 signal.

**Sensitivity adjustment:**

All severity values are adjusted based on the user's sensitivity setting:

```
adjusted_severity = base_severity + (sensitivity - 5) * 10
```

At sensitivity 1: severities are reduced by 40 (only critical threats pass).
At sensitivity 5: no adjustment (default).
At sensitivity 10: severities are increased by 50 (very aggressive detection).

### 6.3 Risk Scorer (`crates/proxy/src/analysis`)

The risk scorer combines all threat signals and request characteristics into a single 0-100 score.

**Scoring factors:**

| Factor | Weight | Description |
|--------|--------|-------------|
| Threat signals | Dominant | `max(highest_severity, avg_severity * 1.2)` |
| Base action risk | Additive (if no threats) | Inherent risk of the action type |
| Argument complexity | Additive | `ln(bytes / 1000) * 5` for payloads > 5KB |

**Risk level classification:**

```
  0                    30                   60                   80                   100
  |-------- Safe -------|---- Moderate ------|------ High --------|---- Critical ------|
  |    Auto-Allow       |    Log + Show      |    Escalate        |    Auto-Block      |
```

| Score Range | Level | Default Behavior |
|-------------|-------|-----------------|
| 0-30 | Safe | Auto-allow, log silently |
| 31-60 | Moderate | Allow, log with dashboard highlight |
| 61-80 | High | Escalate to user for confirmation |
| 81-100 | Critical | Auto-block, alert user |

### 6.4 Decision Gate (`crates/proxy/src/decision.rs`)

The decision gate applies the final verdict using a strict rule hierarchy:

```
Rule 1 (highest priority):
  IF threat has severity >= 95
     AND category == SensitiveContent
     AND label matches (seed phrase | private key | credit card | SSN)
  THEN -> BLOCK (always, regardless of score)
  Confidence: 95%

Rule 2:
  IF risk_score <= auto_allow_threshold (default: 30)
     AND threats is empty
  THEN -> ALLOW
  Confidence: 90%

Rule 3:
  IF risk_score >= auto_block_threshold (default: 80)
  THEN -> BLOCK
  Confidence: 85%

Rule 4 (default):
  Everything else -> ESCALATE
  Confidence: 60%
```

The thresholds are internally derived from the sensitivity slider. Users never see or configure these numbers directly.

### 6.5 Interceptor (`crates/proxy/src/mcp/interceptor.rs`)

The interceptor manages the lifecycle of escalated requests:

**State management:**

```
Interceptor
  |
  +-- pending_approvals: HashMap<String, PendingRequest>
  |     Key: UUID request ID
  |     Value: Tool call details + timeout + status
  |
  +-- learned_rules: Vec<LearnedRule>
        Pattern: tool_name match + optional resource match
        Verdict: Allow or Block
        Tracking: hit_count for visibility
```

**Pending request lifecycle:**

```
  AwaitingUser ---[user approves]---> Approved
       |
       +--------[user denies]------> Denied
       |
       +--------[timeout expires]--> TimedOut (fail-closed: treated as DENY)
```

**Learned rules:**

When a user selects "Allow Always" during an approval, the interceptor creates a `LearnedRule` with:
- `tool_pattern`: The tool name (used for substring matching)
- `resource_pattern`: The resource path, if present (optional additional constraint)
- `verdict`: Allow or Block

These rules are hidden from the default UI. Power users can view and delete them through the Settings page.

### 6.6 Notification Bridge (`crates/notifier`)

The notification bridge sends approval requests to users through out-of-band channels.

**Supported channels:**

| Channel | Status | Integration Method |
|---------|--------|--------------------|
| In-App (Dashboard) | Implemented | flume event channel |
| Telegram | Defined (config structure) | Bot API with rich cards |
| Slack | Defined (config structure) | Webhook with Block Kit |
| Webhook (generic) | Defined (config structure) | HTTP POST with HMAC signature |
| WhatsApp | Planned | Business API |

**Anti-circular-dependency protection:**

The bridge prevents the AI from intercepting its own approval requests. If an AI agent is accessing a Gmail MCP server and the notification channel is email/Gmail, Agents.Security will not use that channel:

```
Conflict pairs:
  gmail tool  <-->  gmail channel
  slack tool  <-->  slack channel
  telegram tool <--> telegram channel
  whatsapp tool <--> whatsapp channel
  email tool  <-->  gmail/email channel
```

When all channels would create a circular dependency, the request is blocked and the user is notified through the dashboard only.

**Anti-replay protection:**

Each approval request includes a single-use cryptographic token (UUID v4). Tokens are tracked in a `used_tokens` list. A token can only be used once; subsequent attempts are rejected.

**Channel fallback:**

If the primary notification channel fails, the bridge attempts fallback channels in order. If all channels fail, the approval request appears only in the Agents.Security dashboard.

### 6.7 Audit Log (`crates/audit`)

The audit log provides tamper-evident, append-only logging of all Agents.Security events.

**Storage:** SQLite with WAL (Write-Ahead Logging) mode.

**Schema:**

```sql
CREATE TABLE events (
    id          TEXT PRIMARY KEY,
    timestamp   TEXT NOT NULL,
    event_type  TEXT NOT NULL,
    agent_id    TEXT,
    tool_name   TEXT,
    resource    TEXT,
    risk_score  INTEGER NOT NULL,
    risk_level  TEXT NOT NULL,
    verdict     TEXT NOT NULL,
    threats     TEXT,           -- JSON array
    reasoning   TEXT,
    raw_data    TEXT,           -- Full serialized event
    prev_hash   TEXT NOT NULL,  -- Hash of previous event
    hash        TEXT NOT NULL   -- HMAC-SHA256(prev_hash || raw_data)
);

CREATE TABLE chain_meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL       -- Stores chain_key (hex-encoded)
);
```

**HMAC-SHA256 hash chain:**

Each event's `hash` is computed as:

```
hash = HMAC-SHA256(chain_key, prev_hash || raw_data)
```

The first event uses `prev_hash = "genesis"`. The chain key is generated once and stored in `chain_meta`. This creates a tamper-evident chain: modifying any historical event breaks the chain, detectable by `verify_chain()`.

**Chain verification:**

```
verify_chain():
  expected_prev = "genesis"
  for each event in insertion order:
    if event.prev_hash != expected_prev:
      return BROKEN at this index
    computed = HMAC-SHA256(chain_key, event.prev_hash || event.raw_data)
    if computed != event.hash:
      return BROKEN at this index
    expected_prev = event.hash
  return VALID
```

**Data retention:**

Events can be pruned by age via `prune(retention_days)`. Pruning removes old events but note that it does break the hash chain for any events that referenced pruned events as their predecessor. Post-pruning verification starts from the first remaining event.

### 6.8 Credential Vault (`crates/vault`)

The vault provides credential isolation -- OAuth tokens and API keys are stored in the OS keychain and injected at the proxy layer. AI agents never see raw credential material.

**Architecture:**

```
+-------------------+       +--------------------+
| Vault             |       | CredentialStore    |
| (metadata layer)  |------>| (trait)            |
|                   |       |                    |
| - id              |       | Implementations:   |
| - label           |       | - MemoryStore      |
| - service         |       | - (OS Keychain)*   |
| - type            |       |                    |
| - created_at      |       | * Planned for      |
| - last_used       |       |   production       |
| - use_count       |       +--------------------+
| - active          |
+-------------------+
```

**Credential types:**

- `OAuthToken` -- OAuth 2.0 access/refresh tokens
- `ApiKey` -- Service API keys
- `BearerToken` -- Bearer authentication tokens
- `Certificate` -- Client certificates
- `Other(String)` -- Extensible for unknown types

**Security properties:**

1. Metadata (label, service, type, usage stats) is stored in memory.
2. Actual secret values go to the credential store backend.
3. The `list_credentials()` method returns only metadata, never secrets.
4. Credentials can be deactivated without deletion (prevents use but preserves audit trail).
5. Usage tracking detects anomalies (e.g., credential used > 1000 times).

**Planned OS keychain backends:**

| Platform | Backend |
|----------|---------|
| macOS | Keychain Services (`security-framework` crate) |
| Windows | Windows Credential Manager (`winapi` DPAPI) |
| Linux | Secret Service API via `libsecret` / `kwallet` |

### 6.9 Tauri IPC Bridge (`src-tauri/src/commands`)

The IPC bridge exposes Rust backend functionality to the React frontend via Tauri's command system.

**Registered commands:**

| Command | Input | Output | Description |
|---------|-------|--------|-------------|
| `get_stats` | -- | `StatsResponse` | Today's allowed/blocked/escalated counts |
| `get_recent_events` | `limit?: u32` | `Vec<SecurityEvent>` | Recent activity events (default 50) |
| `get_pending_approvals` | -- | `Vec<PendingRequest>` | Requests awaiting user decision |
| `resolve_approval` | `request_id, approved, remember` | `bool` | Resolve a pending approval |
| `get_sensitivity` | -- | `u8` | Current sensitivity level (1-10) |
| `set_sensitivity` | `level: u8` | `u8` | Set sensitivity, returns clamped value |
| `get_learned_rules` | -- | `Vec<LearnedRule>` | All learned rules (power user) |
| `remove_learned_rule` | `rule_id: String` | `bool` | Delete a learned rule |
| `verify_audit_chain` | -- | `AuditChainStatus` | Verify hash chain integrity |

**State sharing:**

All commands receive `State<AppState>` which contains:
- `proxy: Arc<Mutex<SecurityProxy>>` -- shared proxy instance
- `event_rx: flume::Receiver<SecurityEvent>` -- real-time event stream

The `set_sensitivity` command hot-reloads both the `DetectionEngine` and `RiskScorer` with the new sensitivity value. No restart required.

---

## 7. Technology Stack

### 7.1 Backend (Rust)

| Dependency | Version | Purpose |
|------------|---------|---------|
| `tokio` | 1.x | Async runtime (full features) |
| `axum` | 0.7 | HTTP server (for HTTP/SSE transport, future) |
| `serde` / `serde_json` | 1.x | Serialization (MCP messages, config, events) |
| `rusqlite` | 0.31 | SQLite with bundled compilation |
| `hmac` + `sha2` | 0.12 / 0.10 | HMAC-SHA256 hash chain |
| `regex` | 1.x | Pattern matching for sensitive content |
| `chrono` | 0.4 | Timestamps with serde support |
| `uuid` | 1.x | UUID v4 for request/rule IDs |
| `flume` | 0.11 | Multi-producer, multi-consumer channels |
| `reqwest` | 0.12 | HTTP client (notifications) |
| `tracing` / `tracing-subscriber` | 0.1 / 0.3 | Structured logging |
| `anyhow` / `thiserror` | 1.x / 2.x | Error handling |
| `toml` | 0.8 | Configuration file parsing |
| `dirs` | 5.x | OS-standard directory paths |
| `hex` | 0.4 | Hex encoding for HMAC output |
| `tower` | 0.4 | HTTP middleware (future) |

### 7.2 Frontend (React)

| Dependency | Version | Purpose |
|------------|---------|---------|
| `react` / `react-dom` | 19.x | UI framework |
| `react-router-dom` | 7.x | Client-side routing |
| `@tauri-apps/api` | 2.x | Tauri IPC bridge |
| `framer-motion` | 11.x | Animations (shield pulse, card transitions) |
| `recharts` | 2.12 | Charts (activity timeline, risk distribution) |
| `lucide-react` | 0.400+ | Icon library |
| `clsx` | 2.1 | Conditional CSS class composition |

### 7.3 Build Tools

| Tool | Version | Purpose |
|------|---------|---------|
| `vite` | 6.x | Frontend bundler (ESBuild-based) |
| `typescript` | 5.6+ | Type safety |
| `tailwindcss` | 3.4 | Utility-first CSS |
| `postcss` / `autoprefixer` | 8.4 / 10.4 | CSS processing |
| `@vitejs/plugin-react` | 4.3 | React Fast Refresh |
| Tauri CLI | 2.x | Desktop app build/dev tooling |

### 7.4 Platform Targets

| Platform | Runtime | Status |
|----------|---------|--------|
| macOS (aarch64, x86_64) | Tauri + WebKit | Primary target |
| Windows (x86_64) | Tauri + WebView2 | Primary target |
| Linux (x86_64) | Tauri + WebKitGTK | Primary target |

---

## 8. Security Model

### 8.1 Threat Model

Agents.Security defends against the following threats:

| Threat | Mitigation |
|--------|------------|
| AI agent reads sensitive data (OTPs, passwords, keys) | Detection engine scans all request arguments and response content |
| AI agent exfiltrates data to external servers | Exfiltration heuristics flag URLs in non-fetch tools, large payloads |
| AI agent performs unauthorized destructive actions | Dangerous action detection flags delete/send/execute operations |
| AI agent accesses private files (.ssh, .env, credentials) | Sensitive path matching blocks access to known credential files |
| AI agent manipulates its own approval | Out-of-band notifications via channels the AI cannot access |
| AI agent replays a previous approval | Single-use cryptographic tokens with anti-replay tracking |
| Tampered audit logs hide malicious activity | HMAC-SHA256 hash chain detects any modification to log history |
| Stolen credentials from the proxy | Credentials stored in OS keychain, never exposed in MCP messages |
| Proxy failure leaves agent unrestricted | Fail-closed design: all error paths result in DENY |

### 8.2 Trust Boundaries

```
  UNTRUSTED                    TRUSTED                    UNTRUSTED
+----------------+     +------------------+     +------------------+
|                |     |                  |     |                  |
|   AI Agent     |     |     Agents.Security        |     |   MCP Server     |
|   (Claude Code |     |   (this app)     |     |   (upstream)     |
|    Cursor      |     |                  |     |                  |
|    OpenClaw)   |     |   User trusts    |     |   May return     |
|                |     |   this code      |     |   sensitive data |
|   May be       |     |                  |     |                  |
|   manipulated  |     |                  |     |                  |
+-------+--------+     +--------+---------+     +--------+---------+
        |                       |                         |
        |     Agents.Security inspects    |     Agents.Security inspects      |
        |     all outbound      |     all inbound         |
        +-----> requests -------+-----> responses --------+
```

### 8.3 Credential Separation

```
  AI Agent             Agents.Security Proxy              OS Keychain
     |                     |                        |
     |-- tools/call ------>|                        |
     |   (no creds)        |-- inject creds ------->|
     |                     |<-- raw credential -----|
     |                     |                        |
     |                     |-- forward to MCP ----->|
     |                     |   (with creds)    MCP Server
     |                     |                        |
     |<-- result ----------|  (creds stripped)      |
     |   (no creds)        |                        |
```

AI agents never handle raw credentials. Agents.Security retrieves them from the OS keychain at the proxy layer and injects them into outbound requests. Responses are filtered to remove any credential material before reaching the agent.

### 8.4 Content Security Policy

The Tauri webview runs with a restrictive CSP:

```
default-src 'self';
style-src 'self' 'unsafe-inline';
font-src 'self' data:;
img-src 'self' data:
```

No external network access from the frontend. All data comes through Tauri IPC commands.

---

## 9. Frontend Architecture

### 9.1 Page Structure

```
App.tsx
  |
  +-- Dashboard     (/dashboard)
  |     +-- ShieldStatus       (overall system status indicator)
  |     +-- StatCounter x4     (total, allowed, blocked, escalated)
  |     +-- ApprovalCard[]     (pending decisions)
  |     +-- ActivityFeed       (real-time event stream)
  |
  +-- Controls      (/controls)
  |     +-- Sensitivity slider (1-10)
  |
  +-- Agents        (/agents)
  |     +-- AgentCard[]        (connected AI agents and their activity)
  |
  +-- Reports       (/reports)
  |     +-- Risk distribution chart
  |     +-- Activity timeline
  |     +-- Audit chain verification
  |
  +-- Settings      (/settings)
        +-- Notification channel config
        +-- Learned rules viewer (power user)
        +-- Data retention
```

### 9.2 Component Hierarchy

```
src/
  components/
    ShieldStatus.tsx      -- Animated shield icon with status colors
    StatCounter.tsx       -- Animated counter with trend indicator
    ActivityFeed.tsx      -- Scrollable event list with risk badges
    ApprovalCard.tsx      -- Rich card with Deny/Allow Once/Allow Always
    AgentCard.tsx         -- Per-agent activity summary
    RiskBadge.tsx         -- Color-coded risk level indicator
  hooks/
    (planned: useSecurityEvents, useSensitivity)
  lib/
    api.ts                -- Tauri invoke() wrappers
    types.ts              -- TypeScript types mirroring Rust structs
    mock-data.ts          -- Development mock data
  pages/
    Dashboard.tsx
    Controls.tsx
    Agents.tsx
    Reports.tsx
    Settings.tsx
  styles/
    globals.css           -- Tailwind imports, custom properties
```

### 9.3 Frontend-Backend Communication

All communication between the React frontend and Rust backend occurs through Tauri's IPC system:

```typescript
// src/lib/api.ts
import { invoke } from "@tauri-apps/api/core";

export async function getStats(): Promise<DailyStats> {
  return invoke("get_stats");
}

export async function resolveApproval(
  requestId: string, approved: boolean, remember: boolean
): Promise<boolean> {
  return invoke("resolve_approval", { requestId, approved, remember });
}
```

The Dashboard polls for updates every 2 seconds. A future improvement will replace polling with Tauri's event system for push-based updates via `event_rx`.

### 9.4 Type Safety

TypeScript types in `src/lib/types.ts` mirror the Rust struct definitions:

| Rust Type | TypeScript Type |
|-----------|----------------|
| `RiskLevel` enum | `"Safe" \| "Moderate" \| "High" \| "Critical"` |
| `Verdict` enum | `"Allow" \| "Block" \| "Escalate"` |
| `SecurityEvent` struct | `SecurityEvent` interface |
| `ThreatSignal` struct | `ThreatSignal` interface |
| `PendingRequest` struct | `PendingRequest` interface |
| `LearnedRule` struct | `LearnedRule` interface |
| `DailyStats` struct | `DailyStats` interface |
| `AuditChainStatus` struct | `AuditChainStatus` interface |

---

## 10. Deployment Model

### 10.1 Distribution

Agents.Security is distributed as a native desktop application for each platform:

```
macOS:    Agents.Security.dmg        (universal binary: aarch64 + x86_64)
Windows:  Agents.Security-setup.exe  (NSIS installer or MSI)
Linux:    agents-security.AppImage   (portable)
          agents-security.deb        (Debian/Ubuntu)
          agents-security.rpm        (Fedora/RHEL)
```

### 10.2 MCP Proxy Integration

Users configure their AI agent to use Agents.Security as the MCP server, with Agents.Security proxying to the real server:

**Before Agents.Security:**
```json
{
  "mcpServers": {
    "gmail": {
      "command": "npx",
      "args": ["@anthropic/mcp-gmail"]
    }
  }
}
```

**After Agents.Security:**
```json
{
  "mcpServers": {
    "gmail": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-gmail"]
    }
  }
}
```

Agents.Security transparently wraps any MCP server. The agent is unaware of the proxy (aside from receiving `-32001` and `-32002` error codes when requests are blocked or pending).

### 10.3 System Tray

Agents.Security runs as a system tray application with a status icon:

| Icon State | Meaning |
|------------|---------|
| Green shield | Active, no pending issues |
| Yellow shield | Approval pending |
| Red shield | Threat blocked recently |
| Gray shield | Proxy not connected |

Clicking the tray icon opens the dashboard. The application does not require a visible window to function -- the proxy runs in the background.

---

## 11. Configuration

### 11.1 Configuration File

Location: `$XDG_CONFIG_HOME/agents-security/agents-security.toml` (Linux), `~/Library/Application Support/agents-security/agents-security.toml` (macOS), `%APPDATA%/agents-security/agents-security.toml` (Windows).

```toml
# Agents.Security Configuration

# Sensitivity level: 1 (relaxed) to 10 (paranoid). Default: 5
sensitivity = 5

# Risk score thresholds (auto-derived from sensitivity; manual override possible)
auto_allow_threshold = 30
auto_block_threshold = 80

# Timeout for user confirmation (seconds). Default: 300 (5 minutes)
escalation_timeout_secs = 300

# Upstream MCP server to proxy
upstream_command = "npx"
upstream_args = ["@anthropic/mcp-gmail"]
```

### 11.2 What Users Configure vs. What Is Automatic

| Aspect | User Configures | Automatic |
|--------|----------------|-----------|
| Sensitivity level | Yes (slider 1-10) | -- |
| Detection patterns | No | Built-in regex patterns |
| Risk scoring | No | Heuristic combination |
| Decision thresholds | No (derived from sensitivity) | Auto-allow <= 30, auto-block >= 80 |
| Notification channels | Yes (which channel) | Anti-circular-dependency |
| Learned rules | No (created by approval decisions) | Pattern matching from user decisions |
| Audit retention | Optional (days) | WAL + HMAC chain |

---

## 12. Data Storage

### 12.1 Storage Locations

| Data | Location | Format |
|------|----------|--------|
| Configuration | `$CONFIG_DIR/agents-security/agents-security.toml` | TOML |
| Audit log | `$DATA_DIR/agents-security/audit.db` | SQLite (WAL mode) |
| Credentials (metadata) | In-memory (process lifetime) | Rust HashMap |
| Credentials (secrets) | OS Keychain | Platform-native |
| Learned rules | In-memory (process lifetime) | Rust Vec |

Note: Learned rules are currently stored in-memory and do not persist across restarts. Persisting learned rules to SQLite is a planned improvement.

### 12.2 SQLite Performance

WAL mode is enabled for concurrent read performance:

```sql
PRAGMA journal_mode=WAL;
PRAGMA synchronous=NORMAL;
```

Indexes exist on:
- `timestamp` (for time-range queries and daily stats)
- `agent_id` (for per-agent filtering)
- `verdict` (for stats aggregation)

---

## 13. Extension Points

### 13.1 Custom Detection Patterns

The `DetectionEngine` is designed to accept additional patterns beyond the built-in set. Future versions may support:

- Community-contributed pattern packs
- Per-service pattern overrides (e.g., tighter patterns for financial MCP servers)

### 13.2 Custom Notification Channels

The `NotificationChannel` trait defines the interface:

```rust
#[async_trait]
pub trait NotificationChannel: Send + Sync {
    async fn send_approval_request(&self, request: &ApprovalRequest) -> Result<()>;
    fn channel_name(&self) -> &str;
}
```

Any channel implementing this trait can be registered with the `NotificationBridge`. Planned implementations include Telegram Bot API, Slack Block Kit, and generic webhooks with HMAC signatures.

### 13.3 Custom Credential Stores

The `CredentialStore` trait allows pluggable backends:

```rust
pub trait CredentialStore: std::fmt::Debug {
    fn get(&self, service: &str, key: &str) -> Result<String>;
    fn set(&self, service: &str, key: &str, value: &str) -> Result<()>;
    fn delete(&self, service: &str, key: &str) -> Result<()>;
}
```

Implementations for macOS Keychain, Windows Credential Manager, and Linux Secret Service are planned.

### 13.4 HTTP/SSE Transport

The current implementation supports stdio transport only. HTTP/SSE transport will use `axum` to expose an HTTP endpoint that agents can connect to, with the same firewall pipeline applied to all messages.

---

## 14. Design Decisions & Rationale

### 14.1 Why Firewall, Not ACL?

**Decision:** No user-authored rules. Built-in heuristics only.

**Rationale:** ACL systems fail in three ways: (1) users do not know what rules to write, (2) new tools and services require new rules that users cannot anticipate, and (3) misconfigured rules create a false sense of security. A firewall with heuristic detection requires zero expertise and adapts to new tools automatically because it inspects content, not tool names.

### 14.2 Why Sensitivity Slider Instead of Per-Category Controls?

**Decision:** One slider (1-10) controls all detection sensitivity.

**Rationale:** User research shows that most users cannot distinguish between 13 detection categories and would not know how to configure them individually. A single "how paranoid should Agents.Security be?" control maps to user intent directly. Power users who want granularity can view and delete learned rules.

### 14.3 Why Local-First?

**Decision:** No cloud backend. Everything runs on the user's machine.

**Rationale:** Agents.Security inspects the most sensitive data a user has: credentials, emails, financial information, medical records. Sending this data to a cloud service for inspection would be a bigger security risk than not having Agents.Security at all. Local-first also means zero latency for the detection pipeline and no account/subscription friction.

### 14.4 Why Tauri Over Electron?

**Decision:** Tauri 2.0 with Rust backend.

**Rationale:** (1) The firewall pipeline must be fast -- regex matching on every MCP message cannot add perceptible latency. Rust provides this. (2) Tauri produces binaries ~10x smaller than Electron. (3) Rust's type system and ownership model prevent the memory safety bugs that would be catastrophic in a security product. (4) Tauri 2.0 supports all three desktop platforms with native webviews.

### 14.5 Why HMAC Hash Chain for Audit?

**Decision:** HMAC-SHA256 chained log instead of plain append-only log.

**Rationale:** A compromised agent or malicious software could tamper with SQLite records to hide blocked requests or fabricate allowed ones. The hash chain makes tampering detectable: modifying any event breaks the chain from that point forward. The HMAC key prevents an attacker from recomputing valid hashes after tampering.

### 14.6 Why Out-of-Band Approval?

**Decision:** Approvals go through Telegram/Slack/WhatsApp, not through the AI agent's own interface.

**Rationale:** If an AI agent is compromised or manipulated (e.g., prompt injection), it could simulate user approval in its own UI. By routing approval through a channel the AI cannot access or control, Agents.Security ensures the human user is actually making the decision.

### 14.7 Why Fail-Closed?

**Decision:** All error paths result in DENY.

**Rationale:** The alternative (fail-open) means that a crash, timeout, or bug in Agents.Security would leave the user's assets unprotected. In a security product, the cost of a false negative (allowing a malicious action) is far higher than the cost of a false positive (blocking a legitimate action). The agent receives a clear error message and can retry.

### 14.8 Why Response Filtering?

**Decision:** Agents.Security redacts sensitive content from MCP responses before they reach agents.

**Rationale:** Even when a request is legitimately allowed (e.g., "read my latest emails"), the response may contain sensitive data the agent should not see (e.g., an OTP code in one of those emails). Response filtering applies the same heuristic patterns to outbound data, replacing detected content with `[REDACTED by Agents.Security]`.

### 14.9 Why Learned Rules Are Hidden?

**Decision:** Rules created by "Allow Always" decisions are hidden by default, visible only in Settings for power users.

**Rationale:** Exposing rules in the main UI would turn Agents.Security into the ACL system it explicitly is not. The learned rules exist as an optimization to prevent repeated escalation for the same action. If a user wants to undo a "remember" decision, they can find and delete the rule in Settings. But the default experience remains zero-configuration.

---

*This document describes Agents.Security version 0.1.0. Architecture decisions are subject to revision as the product evolves through user research and real-world deployment feedback.*
