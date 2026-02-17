# Agents.Security — AI Environment Gateway & Intelligent Shield

A local-first desktop firewall that sits between AI agents and the services they access. Agents.Security intercepts MCP (Model Context Protocol) traffic, inspects it with built-in heuristics, and blocks or escalates suspicious requests — all without configuration.

```
AI Agent ──MCP──► Agents.Security Proxy ──MCP──► MCP Server ──► Service
                      │
                 [Inspect & Decide]
                      │
                 Allow / Block / Escalate
```

## Why Agents.Security

AI agents (Claude Code, OpenClaw, ClawBot, MoltBot, Cursor) need access to your email, files, APIs, crypto wallets, and messaging services. But giving an AI full, unrestricted access to these services is dangerous:

- An agent reading your email can see OTP codes, password resets, and financial data
- An agent with file access can read `.env`, SSH keys, and wallet seed phrases
- An agent with messaging access can send messages as you
- A compromised agent can exfiltrate credentials to external servers

Agents.Security solves this by inspecting every tool call in real time. No rules to write. No configuration needed. Install it, connect your agent, and you're protected.

## Key Features

- **Zero-config firewall** — built-in heuristic detection for OTPs, passwords, API keys, seed phrases, credit cards, SSNs, private keys, financial and medical data. Just a sensitivity slider (1-10).
- **Real-time process monitor** — see every tool call as it happens, like SysInternals for AI agents
- **Out-of-band approval** — escalated requests go to Telegram/Slack/WhatsApp, channels the AI cannot control
- **Credential vault** — OAuth tokens and API keys stored in OS keychain, never visible to agents
- **Response filtering** — sensitive data in MCP responses is redacted before reaching the agent
- **Tamper-evident audit** — HMAC-SHA256 hash chain log of every event
- **Fail-closed** — every error path results in DENY. A crash never means unauthorized access
- **Local-first** — runs entirely on your machine. No cloud. No telemetry. No accounts.

## Installation

### Prerequisites

- [Rust](https://rustup.rs/) (1.75+)
- [Node.js](https://nodejs.org/) (18+)
- System dependencies (Linux only):
  ```
  sudo apt install libglib2.0-dev libgtk-3-dev libwebkit2gtk-4.1-dev librsvg2-dev
  ```

### Build from Source

```bash
git clone https://github.com/hohoho243/agents.security.git
cd agents.security

# Install frontend dependencies
npm install

# Build the frontend
npm run build

# Check Rust backend compiles
cargo check

# Run the Tauri desktop app (development mode)
cargo tauri dev
```

### Build for Production

```bash
cargo tauri build
```

Produces native installers:
- macOS: `.dmg`
- Windows: `.exe` (NSIS/MSI)
- Linux: `.AppImage`, `.deb`, `.rpm`

---

## Agent Integration

Agents.Security works by wrapping the MCP server command. You change your agent's MCP config to route through `agents-security-proxy` instead of calling the MCP server directly.

### Claude Code

Edit `~/.claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "gmail": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "uvx", "--", "mcp-gmail"]
    },
    "filesystem": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-filesystem", "/home/user/projects"]
    }
  }
}
```

### OpenClaw

Edit `~/.openclaw/config.json`:

```json
{
  "mcpServers": {
    "gmail": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "uvx", "--", "mcp-gmail"]
    }
  }
}
```

### ClawBot

Edit `~/.clawbot/mcp.json`:

```json
{
  "mcpServers": {
    "github": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-github"]
    }
  }
}
```

### MoltBot

Edit `~/.moltbot/config.json`:

```json
{
  "mcpServers": {
    "slack": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "mcp-slack"]
    }
  }
}
```

### Cursor

Edit `~/.cursor/mcp.json` — same pattern as above.

### General Pattern

For any agent and any MCP server:

```
Before:  "command": "<mcp-runner>", "args": ["<mcp-package>", ...]
After:   "command": "agents-security-proxy", "args": ["--upstream", "<mcp-runner>", "--", "<mcp-package>", ...]
```

The agent connects to Agents.Security via stdio. Agents.Security spawns the real MCP server as a child process. The agent is unaware of the proxy.

---

## Credential Security

### THE GOLDEN RULE: Never Store Keys in Files Visible to AI Agents

```
WRONG — agent can read these:

  ~/.env                      ← agent reads this
  ~/projects/.env             ← agent reads this
  ~/config/api-keys.json      ← agent reads this
  ~/secrets.txt               ← agent reads this

RIGHT — use Agents.Security credential vault:

  Agents.Security Vault → OS Keychain   ← agent CANNOT access this
```

AI agents with filesystem access can read ANY file in their allowed directories. Storing API keys, OAuth tokens, or secrets in flat files (`.env`, `config.json`, `secrets.yaml`) means **the agent has your credentials**.

Agents.Security prevents this with a three-layer approach:

### Layer 1: Credential Vault (OS Keychain)

Store all credentials through Agents.Security. They go into the OS keychain (macOS Keychain, Windows Credential Manager, Linux Secret Service) — not into files.

```bash
# Store a credential through Agents.Security
agents-security-proxy credential add --service gmail --key oauth_token --value "ya29.a0..."

# Agents.Security injects it automatically when the gmail MCP server needs it
# The AI agent never sees the raw token
```

The agent sends a tool call like `gmail_read({ query: "..." })`. Agents.Security intercepts it, pulls the OAuth token from the vault, injects it into the upstream request, and strips it from the response. The agent never handles credentials.

### Layer 2: Sensitive File Detection

Even without the vault, Agents.Security blocks agents from reading sensitive files:

```
Blocked by default:
  .env, .pem, .key, .p12, .pfx
  .ssh/*, .gnupg/*, .aws/*
  credentials, token.json, .netrc
  wallet.dat, keystore, *.secret
  id_rsa, id_ed25519, known_hosts
  shadow, passwd
```

If an agent tries to read `~/.ssh/id_rsa`, Agents.Security returns an error: `"Agents.Security: Access to sensitive file blocked"`.

### Layer 3: Response Redaction

Even in allowed responses, Agents.Security scrubs sensitive content:

```
Agent reads an email containing:
  "Your verification code is 847293"

Agent receives:
  "Your verification code is [REDACTED by Agents.Security]"
```

Redacted categories: OTPs, passwords, API keys, credit card numbers, SSNs, private keys, seed phrases, bank account numbers.

### What You Should Do

1. **Remove secrets from flat files** in directories AI agents can access
2. **Store credentials in Agents.Security vault** — they go to the OS keychain
3. **Set sensitivity to 7+** if agents access email or financial services
4. **Use out-of-band notifications** (Telegram) for approval requests — do NOT use a channel the AI can access

### Environment Variables

If your MCP server needs environment variables (common for API tokens):

```json
{
  "mcpServers": {
    "github": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-github"],
      "env": {
        "GITHUB_TOKEN": "agents-security:vault:github:token"
      }
    }
  }
}
```

The `agents-security:vault:*` prefix tells Agents.Security to pull the value from the vault at runtime. The actual token never appears in any config file.

---

## How the Firewall Works

### Detection (Automatic)

Agents.Security ships with compiled regex patterns that detect sensitive content without configuration:

| Category | Example Match | Severity |
|----------|--------------|----------|
| OTP / Verification Code | `verification code is 847293` | 85-90 |
| Password | `password is: hunter2` | 80-95 |
| API Key / Token | `api_key=sk-abc123...` | 85-90 |
| Crypto Seed Phrase | 12/24 BIP39 words | 100 (always blocked) |
| Credit Card | Luhn-valid 16-digit numbers | 95 |
| SSN | `XXX-XX-XXXX` | 95 |
| Private Key | `-----BEGIN PRIVATE KEY-----` | 100 (always blocked) |
| Bank Account | IBAN/SWIFT/routing numbers | 85 |

### Risk Scoring

Every request gets a 0-100 risk score:

```
0-30   Safe       → auto-allow, log silently
31-60  Moderate   → allow, highlight in dashboard
61-80  High       → escalate to user for confirmation
81-100 Critical   → auto-block, alert user
```

### Decisions

```
Seed phrases, private keys   → ALWAYS BLOCKED (no override)
Low risk + no threats         → ALLOWED
High risk score               → BLOCKED
Everything in between         → ESCALATED to user
```

When escalated, you get an approval card (in-app, Telegram, or Slack):

```
┌─────────────────────────────────────────┐
│ Agents.Security — Approval Required               │
│                                         │
│ YOUR PROMPT: "Read my latest emails"    │
│ TOOL: gmail_read                        │
│ RESOURCE: inbox                         │
│ RISK: 62 (High)                         │
│ REASON: Response may contain OTP codes  │
│                                         │
│  [ DENY ]  [ ALLOW ONCE ]  [ ALWAYS ]  │
└─────────────────────────────────────────┘
```

---

## Configuration

Agents.Security requires almost no configuration. The only setting most users need:

### Sensitivity Slider (1-10)

| Level | Behavior |
|-------|----------|
| 1-3 | Relaxed — only blocks critical threats (seed phrases, private keys) |
| 4-6 | Balanced (default: 5) — blocks sensitive content, escalates risky actions |
| 7-8 | Strict — escalates most write operations and data access |
| 9-10 | Paranoid — escalates nearly everything, minimal auto-allow |

### Notification Channels

Set up out-of-band notifications in Settings:

- **Telegram** (recommended) — AI agents cannot intercept Telegram messages
- **Slack** — use a private channel
- **In-App only** — simplest, but requires dashboard to be open

Agents.Security detects circular dependencies: if an agent has Slack MCP access, Agents.Security won't use Slack to confirm Slack-related actions.

---

## Architecture

```
agents-security/
  crates/
    proxy/        Core firewall — detection, risk scoring, decision gate, MCP proxy
    vault/        Credential storage — OS keychain integration
    audit/        Tamper-evident logging — HMAC-SHA256 hash chain
    notifier/     Out-of-band notifications — Telegram, Slack, webhooks
  src-tauri/      Tauri desktop app shell — IPC commands, system tray
  src/            React frontend — dashboard, controls, reports, settings
```

**Tech stack:** Tauri 2.0 (Rust + React), SQLite, Tailwind CSS

---

## Development

```bash
# Run Rust tests
cargo test --workspace

# Type-check frontend
npx tsc --noEmit

# Dev mode (frontend only, with mock data)
npm run dev

# Dev mode (full Tauri app)
cargo tauri dev
```

### Project Structure

```
crates/proxy/src/
  detection/          Heuristic engine — pattern matching, threat signals
    engine.rs         DetectionEngine, scan_request(), redact_response()
    patterns.rs       Compiled regex patterns for all categories
  analysis/
    risk.rs           RiskScorer, 0-100 scoring with risk levels
  decision.rs         DecisionGate — allow/block/escalate logic
  mcp/
    message.rs        MCP message parsing (JSON-RPC)
    stdio.rs          stdio transport proxy
    interceptor.rs    Pending approvals, learned rules
  enforcement/        Credential injection, network blocking, process sandbox
  services/           Service registry, built-in adapters, wrapped MCP servers

crates/vault/src/
  lib.rs              Credential metadata + CredentialStore trait

crates/audit/src/
  lib.rs              Append-only SQLite log with HMAC-SHA256 chain

crates/notifier/src/
  lib.rs              NotificationBridge — Telegram, Slack, webhook channels

src/
  pages/              Dashboard, Controls, Agents, Reports, Settings
  components/         ActivityFeed, ApprovalCard, StatCounter, etc.
  lib/api.ts          Tauri IPC bridge (with mock fallback for dev)
```

---

## Security Model

| Threat | Mitigation |
|--------|------------|
| Agent reads OTPs/passwords/keys | Heuristic detection auto-blocks or redacts |
| Agent exfiltrates data | Flags URLs in non-fetch tools, large payloads |
| Agent performs destructive actions | Escalates delete/send/execute to user |
| Agent accesses .ssh, .env, credentials | Sensitive path matching blocks access |
| Agent manipulates its own approval | Out-of-band notification (Telegram/Slack) |
| Agent replays a previous approval | Single-use cryptographic tokens |
| Tampered audit logs | HMAC-SHA256 hash chain detects modification |
| Proxy crash = unprotected agent | Fail-closed: all errors → DENY |
| Credentials stolen from proxy | Stored in OS keychain, never in MCP messages |

---

## License

MIT
