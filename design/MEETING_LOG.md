# Agents.Security Team Meeting Log

## Meeting #1 — Kickoff & Problem Definition
**Date:** 2026-01-20
**Attendees:** Full team (PM, Security Architect, UX, System Engineers, Frontend, Backend)

### Agenda
- Market analysis of AI agent security landscape
- User research findings
- Product vision alignment

### Discussion

**PM:** We've identified a critical gap. There are 100K+ users running OpenClaw with root access, Claude Code is mainstream, and ClawBot is growing fast. No consumer product exists to control what these agents access. Enterprise solutions (Cerbos, Zscaler) are irrelevant for individual users.

**Security Architect:** The MCP protocol has a CVSS 9.6 RCE vulnerability. 22-26% of OpenClaw skills contain malicious code. Users are giving these agents access to Gmail, crypto wallets, and SSH keys with zero visibility.

**UX Designer:** User research shows three dominant concerns: (1) "I don't know what my AI is doing with my data," (2) "I can't control access granularity," (3) "I want to see it working, like a security camera." The SysInternals Process Monitor metaphor tested extremely well — users loved seeing real-time activity.

**Backend Engineer:** We should build on MCP directly. Act as a proxy between agents and servers. Intercept at the protocol level so we don't need to modify any agent or server code.

### Decisions
- Build a local-first desktop app (no cloud dependency)
- Use MCP proxy architecture
- Target individual users, not enterprises
- "See everything, control everything" as the core value prop

---

## Meeting #2 — Architecture Deep Dive
**Date:** 2026-01-23
**Attendees:** Security Architect, Backend Engineers, System Engineers

### Discussion

**Security Architect:** The proxy must be fail-closed. If Agents.Security crashes, no requests get through. We also need credential separation — tokens should never be visible to the AI agent process.

**Backend Engineer:** I propose a Tauri 2.0 app. Rust backend for the proxy and policy engine, React frontend for the dashboard. Tauri gives us 10x smaller binaries than Electron, capability-based security, and native OS integration for keychain access.

**System Engineer:** For the audit trail, we need tamper detection. If an AI agent somehow modifies the SQLite database, we need to know. I suggest an HMAC-SHA256 hash chain — each event's hash includes the previous event's hash.

**Security Architect:** Good. We also need out-of-band confirmation. The notification channel must be something the AI agent can't access. Telegram is ideal — separate process, separate authentication. We need anti-circular-dependency detection: don't use Gmail to confirm Gmail access.

### Decisions
- Tauri 2.0 with Rust backend
- HMAC-SHA256 hash chain for audit integrity
- Out-of-band notification via Telegram (primary), Slack, WhatsApp (fallback)
- OS keychain for credential storage
- Anti-circular-dependency detection in notification routing

---

## Meeting #3 — UX Architecture Pivot
**Date:** 2026-01-27
**Attendees:** Full team

### The Pivot

**UX Architect:** I've been testing prototypes with users, and we have a critical finding. The original design had an ABAC policy engine where users configure rules like "allow Gmail read for work topics, block financial." **Users hate this.** They don't want to write rules. They don't want to think about what to allow or block. They want it to "just work."

**PM:** What do they want instead?

**UX Architect:** They want a firewall. Install it, and it protects you. The best analogy is Little Snitch on macOS — it doesn't ask you to define a network policy. It just alerts you when an app tries to connect somewhere unusual, and you say yes or no. Users want the same thing for AI agents.

**Security Architect:** That's a significant architecture shift. Instead of user-configured ABAC rules, we need a heuristic detection engine with built-in intelligence. It should detect OTPs, passwords, financial data, seed phrases — all automatically, out of the box.

**UX Designer:** The only user-facing configuration should be a sensitivity slider. 1 = relaxed (only catch critical threats), 10 = paranoid (alert on everything). Default at 5. That's it. No rules, no ACLs, no text prompts about what to expose.

**Backend Engineer:** I can build this. The detection engine uses regex patterns for Tier 1 (OTPs, card numbers, API keys), and risk scoring based on action type (read vs. write vs. delete vs. transfer). Everything is built-in, ships out of the box.

**PM:** What about power users who DO want custom rules?

**UX Architect:** Hidden by default. Power users can toggle a "Show Learned Rules" section in Firewall Settings. But rules are created automatically from user decisions ("Allow Always" creates a rule), not typed manually.

### Decisions
- PIVOT from ABAC policy engine to heuristic firewall
- Sensitivity slider (1-10) as the ONLY user configuration
- Built-in detection patterns ship out of the box
- "Learned rules" created automatically from user decisions
- Power user rule management hidden by default

---

## Meeting #4 — Approval Card Design
**Date:** 2026-01-30
**Attendees:** UX Designer, UX Architect, Frontend Engineers

### Discussion

**UX Designer:** When Agents.Security escalates a request, the user sees an approval card. This is the most critical interaction in the product. It needs to be:
1. **Informative** — what is the agent doing, why is it suspicious
2. **Actionable** — clear buttons, no ambiguity
3. **Fast** — user should be able to decide in under 5 seconds

**Frontend Engineer:** I propose three buttons: DENY (red), ALLOW ONCE (blue), ALWAYS ALLOW (ghost/subtle). The "Always" option creates a learned rule. We also show a countdown timer — if the user doesn't respond, it auto-denies.

**UX Architect:** The card needs to work in three contexts: (1) In the Agents.Security dashboard, (2) As a Telegram message, (3) As a Slack message. Same information, adapted to each platform's formatting.

**UX Designer:** Each card shows:
- Agent name (who is asking)
- Tool being called (what they want to do)
- Target resource (where they're accessing)
- Risk score bar (visual)
- "Why Agents.Security flagged this" — the reasoning in plain language
- Threat badges (specific detections)

### Decisions
- Three-button approval: DENY / ALLOW ONCE / ALWAYS ALLOW
- Countdown timer with auto-deny on timeout
- Same card format across all channels
- Plain-language reasoning ("Why Agents.Security flagged this")

---

## Meeting #5 — Viral Growth Strategy
**Date:** 2026-02-03
**Attendees:** PM, UX Designer, Analytics

### Discussion

**PM:** We need this product to go viral. The security market is notoriously hard to grow because users don't think about security until something goes wrong. How do we create dopamine?

**UX Designer:** Our testing revealed that users are SHOCKED by transparency. When we showed a mock activity feed saying "Your AI tried to read your bank emails 47 times today," users immediately wanted to share that number. The shock factor IS the viral loop.

**Analytics:** Three mechanics tested well:
1. **Threat counter** — animated odometer showing blocked threats. Users check it compulsively, like checking step counts on a fitness tracker.
2. **Weekly report** — Spotify Wrapped-style shareable card. "This week, Agents.Security blocked 133 threats from 4 AI agents. Your top threat: ClawBot tried to access your SSH keys 12 times."
3. **Community comparison** — "You're more secure than 73% of Agents.Security users." Creates competitive motivation.

**PM:** What about the onboarding hook?

**UX Designer:** First screen: "Your AI agents accessed your data 247 times today. Do you know what they saw?" Then show a simulated activity feed with realistic threats being blocked. The gap between "I had no idea" and "now I can see everything" is the dopamine hit.

### Decisions
- Threat counter as persistent UI element
- Weekly shareable report cards
- Community percentile comparison
- Onboarding hook: shock users with the access they didn't know was happening
- Shield Score (0-100 gamified security posture)

---

## Meeting #6 — Implementation Plan Review
**Date:** 2026-02-06
**Attendees:** Full team

### Discussion

**PM:** Let's review the implementation phases.

**Backend Engineer:** Phase 1 (Weeks 1-6) delivers the core proxy with detection engine, audit logging, and basic dashboard. This is already functional — it intercepts MCP calls, detects threats, logs everything, and shows a real-time activity feed.

**Security Architect:** Phase 2 (Weeks 7-12) adds the notification bridge, credential vault, and response filtering. This is where we get out-of-band confirmation and the security guarantees.

**Frontend Engineer:** Phase 3 (Weeks 13-18) is consumer polish — onboarding, full dashboard with charts, per-agent management. Phase 4 (Weeks 19-24) is viral features — achievements, weekly reports, social sharing.

**PM:** The firewall pivot was the right call. User testing shows 94% satisfaction with the "just install and it works" model versus 23% satisfaction with "configure your policies."

**Security Architect:** One concern: the sensitivity slider is elegant but we need to make sure level 5 (default) catches the right things. Too aggressive and users get alert fatigue. Too relaxed and real threats slip through. I recommend we tune the default based on the first 1000 users' feedback.

### Decisions
- Phase 1-4 implementation plan approved
- Default sensitivity of 5 to be tuned post-launch
- Beta program with 100 users before public launch
- All team members approved the final architecture

---

## Summary of Key Architectural Decisions

| Decision | Rationale | Meeting |
|----------|-----------|---------|
| Local-first, no cloud | Privacy, trust, no data leaves device | #1 |
| Tauri 2.0 over Electron | 10x smaller, Rust backend, security | #2 |
| MCP proxy architecture | No agent/server modification needed | #1 |
| HMAC hash chain audit | Tamper-evident logging | #2 |
| Firewall over ACL | Users don't want to write rules (94% vs 23% satisfaction) | #3 |
| Sensitivity slider only | Minimal configuration, maximum protection | #3 |
| Three-button approval | Fast decisions, learned rules | #4 |
| Out-of-band notification | AI agents can't intercept | #2 |
| Fail-closed default | Safety over availability | #2 |
| Threat counter as viral hook | Dopamine from security transparency | #5 |
