# Agents.Security Setup Guide — Telegram Bot Instructions

> Copy the text block below and send it to your AI bot in Telegram (Claude, ChatGPT, or any assistant).
> The bot will walk you through every step interactively.

---

## Quick Start — Send This to Your Bot

```
I need you to help me set up Agents.Security — an AI firewall that protects my files,
keys, and services from AI agents. Walk me through EVERY step below, one at a
time. After each step, wait for me to confirm before moving to the next.
Ask me what OS I'm on first (macOS / Linux / Windows).

Here is the full plan:

STEP 1 — INSTALL Agents.Security
- Clone: git clone https://github.com/hohoho243/agents.security.git
- Install Rust if I don't have it (rustup.rs)
- Install Node.js 18+ if I don't have it
- On Linux: install system libs (libglib2.0-dev libgtk-3-dev libwebkit2gtk-4.1-dev librsvg2-dev)
- Run: cd agents.security && npm install && cargo check
- Build: cargo tauri build (or cargo tauri dev for testing)

STEP 2 — AUDIT MY SECRETS
Find every secret I have lying around in plain files. Search for:
- Files: .env, .env.local, .env.production, .env.*, credentials.json, token.json, secrets.*, *.pem, *.key, *.p12
- Directories: ~/.ssh/, ~/.gnupg/, ~/.aws/, ~/.config/gcloud/
- Content patterns: grep -r "sk-" "api_key" "secret_key" "password" "token" "PRIVATE KEY" in my home directory
- MCP config files: ~/.claude/claude_desktop_config.json, ~/.cursor/mcp.json, ~/.openclaw/config.json, ~/.clawbot/mcp.json
- Show me what you find and where the danger is

STEP 3 — CREATE A DEDICATED SERVICE USER
Create a separate OS user for running AI agents so they physically cannot
read my personal files:

Linux:
  sudo useradd -r -m -s /bin/bash agentsec
  sudo mkdir -p /home/agentsec/.config/agents-security
  sudo chown -R agentsec:agentsec /home/agentsec

macOS:
  sudo dscl . -create /Users/agentsec
  sudo dscl . -create /Users/agentsec UserShell /bin/bash
  sudo dscl . -create /Users/agentsec UniqueID 599
  sudo dscl . -create /Users/agentsec PrimaryGroupID 20
  sudo dscl . -create /Users/agentsec NFSHomeDirectory /Users/agentsec
  sudo mkdir -p /Users/agentsec
  sudo chown -R agentsec:staff /Users/agentsec

STEP 4 — MOVE SECRETS TO OS KEYCHAIN
Move every secret from flat files into the OS keychain where AI agents
cannot read them:

macOS (Keychain):
  security add-generic-password -a "agents-security" -s "openai" -w "sk-abc123..." -T "" login.keychain
  security add-generic-password -a "agents-security" -s "github" -w "ghp_xxx..." -T "" login.keychain
  security add-generic-password -a "agents-security" -s "anthropic" -w "sk-ant-xxx..." -T "" login.keychain
  security add-generic-password -a "agents-security" -s "gmail-oauth" -w "ya29.xxx..." -T "" login.keychain

Linux (secret-tool / GNOME Keyring):
  echo -n "sk-abc123..." | secret-tool store --label="OpenAI API Key" service openai key api_key
  echo -n "ghp_xxx..." | secret-tool store --label="GitHub Token" service github key token
  echo -n "sk-ant-xxx..." | secret-tool store --label="Anthropic Key" service anthropic key api_key

Windows (Credential Manager):
  cmdkey /generic:openai /user:agents-security /pass:sk-abc123...
  cmdkey /generic:github /user:agents-security /pass:ghp_xxx...

After storing each one, delete it from the flat file immediately.

STEP 5 — LOCK DOWN FILE PERMISSIONS
Make sure the agent user CANNOT read my secrets even if Agents.Security has a bug:

Linux/macOS:
  # SSH keys — owner only
  chmod 700 ~/.ssh
  chmod 600 ~/.ssh/id_*
  chmod 600 ~/.ssh/config
  chmod 644 ~/.ssh/*.pub

  # AWS credentials — owner only
  chmod 700 ~/.aws
  chmod 600 ~/.aws/credentials
  chmod 600 ~/.aws/config

  # GPG — owner only
  chmod 700 ~/.gnupg
  chmod 600 ~/.gnupg/private-keys-v1.d/*

  # Any .env files — owner only
  find ~ -name ".env*" -type f -exec chmod 600 {} \;

  # Any .pem / .key files — owner only
  find ~ -name "*.pem" -type f -exec chmod 600 {} \;
  find ~ -name "*.key" -type f -exec chmod 600 {} \;

  # Verify agent user cannot read them:
  sudo -u agentsec cat ~/.ssh/id_ed25519  # should say "Permission denied"
  sudo -u agentsec cat ~/.aws/credentials  # should say "Permission denied"

STEP 6 — CLEAN SECRETS FROM CONFIG FILES
My MCP config files probably have API tokens inline. Remove them:

BEFORE (dangerous — token in plain text):
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["@anthropic/mcp-github"],
      "env": { "GITHUB_TOKEN": "ghp_xxxxxxxxxxxx" }
    }
  }
}

AFTER (safe — Agents.Security injects from vault):
{
  "mcpServers": {
    "github": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-github"],
      "env": { "GITHUB_TOKEN": "agents-security:vault:github:token" }
    }
  }
}

Do this for EVERY MCP server in my config. Replace the raw token with
"agents-security:vault:SERVICE:KEY" and store the actual token in the keychain (Step 4).

STEP 7 — STORE CREDENTIALS IN Agents.Security VAULT
Register each credential with Agents.Security so it can inject them at proxy time:

  agents-security-proxy credential add --service github --key token --value "ghp_xxx..."
  agents-security-proxy credential add --service openai --key api_key --value "sk-abc..."
  agents-security-proxy credential add --service gmail --key oauth_token --value "ya29..."
  agents-security-proxy credential add --service anthropic --key api_key --value "sk-ant..."
  agents-security-proxy credential add --service slack --key bot_token --value "xoxb-..."

STEP 8 — CONFIGURE Agents.Security MCP PROXY FOR EACH AGENT
Rewrite every agent config to route through Agents.Security:

Claude Code (~/.claude/claude_desktop_config.json):
{
  "mcpServers": {
    "gmail": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "uvx", "--", "mcp-gmail"]
    },
    "github": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-github"]
    },
    "filesystem": {
      "command": "agents-security-proxy",
      "args": ["--upstream", "npx", "--", "@anthropic/mcp-filesystem", "/home/user/projects"]
    }
  }
}

OpenClaw (~/.openclaw/config.json): same pattern
ClawBot (~/.clawbot/mcp.json): same pattern
Cursor (~/.cursor/mcp.json): same pattern

STEP 9 — RUN Agents.Security AS A SYSTEM SERVICE
Set up Agents.Security to start automatically and run under the dedicated user:

Linux (systemd):
  Create /etc/systemd/system/agents-security.service:

  [Unit]
  Description=Agents.Security AI Firewall
  After=network.target

  [Service]
  Type=simple
  User=agentsec
  Group=agentsec
  WorkingDirectory=/opt/agents-security
  ExecStart=/opt/agents-security/agents-security-proxy --config /etc/agents-security/agents-security.toml
  Restart=always
  RestartSec=5

  # Security hardening
  NoNewPrivileges=true
  ProtectSystem=strict
  ProtectHome=read-only
  PrivateTmp=true
  ReadOnlyPaths=/
  ReadWritePaths=/var/lib/agents-security /var/log/agents-security

  [Install]
  WantedBy=multi-user.target

  Then:
  sudo systemctl daemon-reload
  sudo systemctl enable agents-security
  sudo systemctl start agents-security

macOS (launchd):
  Create ~/Library/LaunchAgents/com.agents.security.plist:

  <?xml version="1.0" encoding="UTF-8"?>
  <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
  <plist version="1.0">
  <dict>
    <key>Label</key><string>com.agents.security</string>
    <key>ProgramArguments</key>
    <array>
      <string>/usr/local/bin/agents-security-proxy</string>
      <string>--config</string>
      <string>~/.config/agents-security/agents-security.toml</string>
    </array>
    <key>RunAtLoad</key><true/>
    <key>KeepAlive</key><true/>
  </dict>
  </plist>

  Then:
  launchctl load ~/Library/LaunchAgents/com.agents.security.plist

STEP 10 — SET Agents.Security SENSITIVITY
Open the Agents.Security dashboard or edit the config file:

  ~/.config/agents-security/agents-security.toml (Linux)
  ~/Library/Application Support/agents-security/agents-security.toml (macOS)
  %APPDATA%/agents-security/agents-security.toml (Windows)

  sensitivity = 7

Recommended levels:
  5 = balanced (default, good for coding agents)
  7 = strict (recommended if agent accesses email, payments, or crypto)
  9 = paranoid (escalates nearly everything, for initial testing)

STEP 11 — SET UP TELEGRAM NOTIFICATIONS
So Agents.Security can ask me for approval through Telegram (out of AI's reach):

  1. Open Agents.Security Settings > Notifications > Telegram
  2. Scan the QR code or open the bot link
  3. Send /start to the bot
  4. Agents.Security confirms the connection
  5. Now when Agents.Security needs approval, I get a Telegram message with
     DENY / ALLOW ONCE / ALWAYS ALLOW buttons

STEP 12 — VERIFY EVERYTHING WORKS
Run these checks:

  # Test that agent user cannot read my secrets
  sudo -u agentsec cat ~/.ssh/id_ed25519       # "Permission denied" = GOOD
  sudo -u agentsec cat ~/.aws/credentials       # "Permission denied" = GOOD
  sudo -u agentsec cat ~/.env                   # "Permission denied" = GOOD

  # Test SSH connection to verify the key is accessible
  ssh -T git@github.com                            # Should still work for MY user

  # Test Agents.Security proxy
  echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | agents-security-proxy --upstream npx -- @anthropic/mcp-github

  # Check Agents.Security logs
  sudo journalctl -u agents-security -f   # Linux
  log show --predicate 'process == "agents-security-proxy"' --last 5m   # macOS

  # Verify no secrets in plain files anymore
  grep -r "sk-" ~/.claude/ ~/.cursor/ ~/.openclaw/ 2>/dev/null  # Should find NOTHING
  grep -r "ghp_" ~/.claude/ ~/.cursor/ ~/.openclaw/ 2>/dev/null  # Should find NOTHING
  grep -r "xoxb-" ~/.claude/ ~/.cursor/ ~/.openclaw/ 2>/dev/null  # Should find NOTHING

After each step, tell me what you did and what the output was. If anything
fails, help me fix it before moving on. Let's start — what OS am I running?
```

---

## What This Does

| Step | What | Why |
|------|------|-----|
| 1 | Install Agents.Security | Get the firewall running |
| 2 | Audit secrets | Find every exposed key on your system |
| 3 | Create service user | AI runs as separate OS user, can't read your files |
| 4 | Move to keychain | Secrets go to OS-level encrypted storage |
| 5 | Lock permissions | chmod 600 on all sensitive files |
| 6 | Clean configs | Remove raw tokens from MCP config files |
| 7 | Agents.Security vault | Register credentials for proxy-time injection |
| 8 | Route through Agents.Security | Every MCP call goes through the firewall |
| 9 | System service | Agents.Security starts on boot, runs sandboxed |
| 10 | Set sensitivity | How aggressive the firewall should be |
| 11 | Telegram alerts | Approval requests via channel AI can't access |
| 12 | Verify | Confirm everything is locked down |

---

## Security Layers After Setup

```
LAYER 1: OS User Isolation
  Your files (chmod 600) ──X──► agentsec user (Permission denied)

LAYER 2: Agents.Security Credential Vault
  OS Keychain ──► Agents.Security Proxy ──► MCP Server
  AI agent never sees raw credentials

LAYER 3: Agents.Security Heuristic Firewall
  Every tool call inspected for:
  - OTP codes, passwords, API keys, seed phrases
  - Private keys, credit cards, SSNs
  - Destructive actions (delete, send, execute)
  - Data exfiltration (large payloads, suspicious URLs)

LAYER 4: Out-of-Band Approval
  Risky requests ──► Telegram notification ──► YOU decide
  AI cannot intercept or forge the approval

LAYER 5: Response Redaction
  Even allowed responses get sensitive data scrubbed:
  "Your code is 847293" → "Your code is [REDACTED by Agents.Security]"

LAYER 6: Tamper-Evident Audit
  Every event logged with HMAC-SHA256 hash chain
  Tampering breaks the chain and is detectable
```

---

## Shorter Version (If You Want Less Detail)

Send this to your Telegram bot for a quick setup:

```
Help me install and configure Agents.Security AI firewall from
https://github.com/hohoho243/agents.security

I need you to:
1. Clone and build it (I'm on [macOS/Linux/Windows])
2. Find all API keys and secrets in plain files on my system
3. Move them all to OS keychain
4. Create a dedicated "agentsec" OS user for running AI bots
5. Lock file permissions so agentsec can't read my secrets
6. Remove raw tokens from my MCP configs (~/.claude/, ~/.cursor/, etc.)
7. Replace them with "agents-security:vault:service:key" references
8. Set up Agents.Security as system service running as agentsec
9. Configure sensitivity to 7 (strict)
10. Help me verify no secrets are exposed

Walk me through one step at a time. Wait for my confirmation after each.
```

---

## Emergency: Quick Lockdown (No Agents.Security Yet)

If you can't install Agents.Security right now but want to secure your keys immediately, send this to the bot:

```
I have AI agents (Claude Code / OpenClaw / ClawBot) with MCP access to my
system. I need to lock down my secrets RIGHT NOW before setting up a firewall.

Help me do these 4 things immediately:

1. Find every secret in my home directory:
   grep -rl "sk-\|ghp_\|xoxb-\|PRIVATE KEY\|api_key\|secret_key" ~/ 2>/dev/null

2. Lock file permissions on all sensitive files:
   chmod 600 ~/.ssh/id_* ~/.aws/credentials ~/.env* 2>/dev/null
   chmod 700 ~/.ssh ~/.aws ~/.gnupg 2>/dev/null

3. Move API tokens from MCP configs to environment variables:
   - Edit ~/.claude/claude_desktop_config.json
   - Replace inline tokens with env var references
   - Export tokens only in my shell profile, not in agent-readable files

4. Check what my AI agent can actually read:
   List the directories in the MCP filesystem config and check for
   sensitive files in those paths.

Show me what you find. I'm on [macOS/Linux/Windows].
```
