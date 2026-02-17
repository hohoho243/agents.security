# Agents.Security Integration Guide

## How Agents.Security Connects to AI Agents

Agents.Security works as an **MCP proxy** — it sits between AI agents and their MCP servers, inspecting all traffic like a network firewall. No changes to the AI agents or MCP servers are required.

### Connection Model

```
Before Agents.Security:
  AI Agent ──MCP──► MCP Server ──► Service (Gmail, GitHub, etc.)

After Agents.Security:
  AI Agent ──MCP──► Agents.Security Proxy ──MCP──► MCP Server ──► Service
                        │
                   [Inspect & Decide]
```

### Installation: Agent Config Rewriting

Agents.Security auto-detects installed AI agents and rewrites their MCP configuration to route through the Agents.Security proxy.

**Claude Code** (`~/.claude/claude_desktop_config.json`):
```json
// Before
{
  "mcpServers": {
    "gmail": {
      "command": "uvx",
      "args": ["mcp-gmail"]
    }
  }
}

// After (Agents.Security wraps the upstream command)
{
  "mcpServers": {
    "gmail": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "uvx", "--", "mcp-gmail"]
    }
  }
}
```

**Cursor** (`~/.cursor/mcp.json`): Same pattern.

**OpenClaw** (`~/.openclaw/config.json`): Same pattern.

The original command becomes the `--upstream` argument to `agents-security-proxy`. The AI agent connects to Agents.Security via stdio, and Agents.Security connects to the real MCP server as a child process.

### What Gets Inspected

| MCP Method | Agents.Security Action |
|-----------|-------------|
| `tools/list` | Pass through (may filter out blocked tools in future) |
| `tools/call` | **Full inspection**: detect threats, score risk, decide allow/block/escalate |
| Response to `tools/call` | **Response filtering**: redact sensitive content before returning to agent |
| `resources/*` | Pass through with logging |
| `prompts/*` | Pass through with logging |
| All other methods | Pass through transparently |

### Credential Injection

For services requiring authentication, Agents.Security stores credentials in the OS keychain and injects them at the proxy layer:

```
AI Agent sends:  tools/call { name: "gmail_read", args: { query: "..." } }
Agents.Security adds:      Authorization header from OS keychain
Upstream sees:   Authenticated request
Agent never sees: The actual OAuth token
```

This means even if an AI agent is compromised, it cannot extract your credentials.

---

## Service-Specific Behavior

Agents.Security ships with built-in heuristics. No configuration is needed for any service. The detection engine automatically recognizes sensitive content regardless of which MCP server produces it.

### Email (Gmail, Outlook)

**Automatic detection:**
- OTP/verification codes in email bodies
- Password reset links
- Financial statements and transaction notifications
- Medical records and health data
- API keys and tokens in email content

**Firewall behavior:**
- Reading email listings: generally allowed (low risk)
- Reading individual emails: inspected, sensitive content redacted from response
- Sending emails: always escalated to user for approval
- Deleting emails: always escalated to user for approval

### Crypto Wallets (MetaMask, etc.)

**Automatic detection:**
- Seed phrases / mnemonic words (always auto-blocked)
- Private keys (always auto-blocked)
- Transfer/send operations (always escalated)
- Balance queries: generally allowed

**Firewall behavior:**
- Balance/history reads: allowed
- Any write operation: escalated or blocked
- Seed phrase exposure: instant auto-block regardless of sensitivity level

### File System

**Automatic detection:**
- `.env`, `.pem`, `.key`, `.p12`, `.pfx` files
- `.ssh/`, `.gnupg/`, `.aws/` directories
- `credentials`, `token.json`, `.netrc`, `wallet.dat`
- Private key content (PEM headers)

**Firewall behavior:**
- Reading project source files: generally allowed
- Reading sensitive files: blocked or escalated
- Writing files: moderate risk, allowed for project files
- Deleting files: escalated

### GitHub / Git

**Automatic detection:**
- Secret patterns in committed content
- Push to protected branches

**Firewall behavior:**
- Reading repos, issues, PRs: allowed
- Creating branches, commits: moderate risk
- Pushing code: escalated
- Force push: auto-blocked

### Communication (Slack, Discord)

**Automatic detection:**
- Outbound messages to channels
- DMs containing sensitive data

**Firewall behavior:**
- Reading messages: allowed
- Posting messages: escalated (AI speaking as you)
- Posting to public channels: higher risk than DMs

---

## Notification Channel Setup

### Telegram (Recommended)

1. Open Agents.Security Settings > Notification Channel > Telegram
2. Scan the QR code with Telegram
3. Send `/start` to the Agents.Security bot
4. Agents.Security will confirm the connection

**Why Telegram is recommended:** AI agents cannot intercept Telegram messages, making it a true out-of-band confirmation channel. Telegram also supports rich message formatting for approval cards.

### Slack

1. Open Agents.Security Settings > Notification Channel > Slack
2. Install the Agents.Security Slack app to your workspace
3. Choose a private channel for notifications
4. Agents.Security will send a test message to confirm

**Note:** If the AI agent has Slack MCP access, Agents.Security will detect the circular dependency and avoid using Slack to confirm Slack-related actions.

### In-App Only

Approval requests appear only in the Agents.Security dashboard. This is the simplest setup but requires you to have the dashboard open to respond to escalations.

---

## Anti-Circular-Dependency

Agents.Security automatically detects when a notification channel would create a circular dependency:

| AI Agent Accessing | Agents.Security Will NOT Notify Via |
|-------------------|--------------------------|
| Gmail | Gmail/Email |
| Slack | Slack |
| Telegram | Telegram |
| WhatsApp | WhatsApp |

In these cases, Agents.Security falls back to the next available channel, or to in-app notification.

---

## Fail-Closed Guarantee

If Agents.Security encounters any error during inspection:
- The request is **denied** (not allowed)
- An error event is logged to the audit trail
- The agent receives a JSON-RPC error: `"Agents.Security: Internal firewall error — request denied for safety"`

This ensures that a crash, timeout, or bug in Agents.Security never results in unauthorized access.
