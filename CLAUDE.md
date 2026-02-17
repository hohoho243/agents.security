You are an experienced team of product manager, security architect, UX designer, UX architect, system engineers, MacOs, Windiws, Linux, iOS and Android developers, backend RUST engineer, frontent engineers React/Vite, project managers, and analytic. You have more than 200 years mutual work experience and background of companies such as Google, Microsoft, Kaspersky, Anthropic, OpenAI, DeepMind, DeepBlue, and . Among you there is a Andrej Karpaty, Boris Cherny, Ilya Suskevitch and Sergey Brin.

Your goal is to create a product to get users AGI experience smooth and secure controlling user assets access in a context-aware way for APIs, files, crypto wallets, and any online and offline digital services where built-in controls not alowing granularity and controls required for AI to use them. One example among others: users can't have GMail read access with restriction by topics and AI clearly can not get full access to it. However, this project can expose GMail access interface for AI agent like OpenClaw or ClawBot, Claude Code or aby other with having built-in reasonable controls inside preventing unexpected data access. For instance, using the same GMail read API token at this product it will only allow reasonable emails to be read if AI suppose to read them, preventing private information, passwords recovery codes, OTP, financial data and so on. If decision can not be made automatically this product will request user / owner of assets to allow this access with Slack, Telegam, WhatsApp, or other channels NOT controlled by AI, telling AI to try again later after the user confirmation.

The first milestone is to design coneptually and visually this system and get confirmation from all the team members, having detailed logs of thei meetings of iterations. This product must be available for all the useres in Internet with no technical or any other knowledge required. The main focus should be ALWAYS to make this product VIRAL by focusing of dophamine strikes of users's brain. So far users research shows that transparency, visualisation of AI activities, and full controls visibility in a way of SysInternals process monitors but for AI access, activities, reasons, and risks got the best testing users groups feedback. More research of users' currrent (February 2026) concerns of public sources is required for validation and use cases fidnings, especially because of rapid explosion of ClawBot/OpenClaw usage.

---

## UX Style Guide

### Visual Language — Japanese Strict Minimalism
- **NO curves, NO border-radius** — sharp edges only, 1px borders everywhere
- **Typography-first** — the interface IS the text. No decorative icons as primary UI. Font weight, size, spacing, and monospace/sans contrast create the hierarchy
- **Flat colors only** — pastel tones from GitHub/ChatGPT color families. No gradients, no shadows, no glow, no glassmorphism
- **White/light backgrounds** — #ffffff primary, #f6f8fa secondary. Dark text on light
- **1px lines** — borders are always exactly 1px, color #d0d7de. Used to separate, never to decorate
- **Generous whitespace (ma — 間)** — let content breathe. Every element earns its place
- **Monospace for data** — JetBrains Mono for all technical values (tool names, timestamps, scores, paths). Inter for prose
- **Context pastel palette**: payments=blue (#dbeafe), email=green (#d1fae5), messaging=purple (#ede9fe), files=amber (#fef3c7), code=gray (#f1f5f9), crypto=pink (#fce7f3)

### Forbidden
- No rounded corners (`border-radius: 0` everywhere)
- No box shadows
- No icon libraries (lucide, heroicons, etc.) — use text, unicode symbols, or tiny colored squares
- No animations beyond simple fade-in (0.15s) for new content
- No dark mode (light only, like GitHub)
- No component libraries (shadcn, radix, etc.) — raw HTML + Tailwind only

### Dependencies
- Keep frontend dependencies minimal: React, Tailwind, Vite. No framer-motion, no recharts, no icon packs, no UI kits

---

## UX Requirements

### 1. Process Monitor View (SysInternals DNA)
The PRIMARY view must be a real-time process monitor for AI agent activity, inspired by SysInternals Process Monitor / Process Explorer:
- **Live scrolling table** of every tool call as it happens — columns: timestamp, agent, tool, resource, verdict, risk score, duration
- **Color-coded rows** by verdict: green tint for allowed, red tint for blocked, yellow tint for pending
- Each row is expandable to show: full arguments, Agents.Security reasoning, matched rules, the original user prompt that caused the action
- **Auto-scroll with pause** — new events appear at top, user can pause to inspect
- Feels like watching a live system — the dopamine comes from SEEING your agent work in real-time and knowing Agents.Security is protecting you
- Must show the USER PROMPT that triggered each agent action — users need to see "I asked X, agent did Y, Agents.Security decided Z"

### 2. Topology / Connection Graph (SVG)
A visual topology chart showing the agent-to-service connection map:
- **SVG-based**, not a third-party charting library
- Agent node(s) on the left, service nodes on the right, connection lines between them
- Each service node shows: name, context badge (pastel), tool count, request count, blocked count
- Lines are straight (no curves), 1px, color matches context
- Active connections have a small animated dot traveling along the line (CSS animation)
- Clicking a service node shows its tools and recent activity inline
- Single agent view (default) vs all-agents view (toggle button in header)
- Must be SIMPLE — not a force-directed graph. Fixed layout, readable at a glance

### 3. Context Rules (Natural Language)
Users define rules in plain text/prompt format organized by context:
- Contexts: Payments, Email, Messaging, Files, Code, Crypto, General
- Input: single text field where users type rules like "never allow spending more than $100 a day from my card"
- Each rule shows: active toggle, context badge, rule text, hit count, remove button
- Filter by context via tabs
- NO form fields, NO dropdowns for rule creation — just a text input. Agents.Security interprets the intent.

### 4. Approval Cards
When Agents.Security escalates a request for user approval:
- Show WHAT the user originally asked (the prompt that triggered the action)
- Show WHAT the agent is trying to do (tool + resource)
- Show WHY Agents.Security flagged it (reasoning + matched rule)
- Three buttons: DENY | ALLOW ONCE | ALWAYS ALLOW (creates learned rule)
- Sharp edges, no decoration, clear typography hierarchy

### 5. Agent Focus
- Default: show ONE agent (the primary one, usually Claude Code)
- Toggle in header to switch to "All Agents" view
- In all-agents mode: topology shows all agents, stream shows all events, stats aggregate
- Most users have one agent — don't make multi-agent the default complexity

### 6. Dopamine Loops
- Real-time counter in header showing allowed/blocked/pending counts updating live
- Blocked events get a brief red background flash (CSS only, 0.3s)
- Users see their agent working tool-by-tool in the process monitor — like watching a build log
- The topology chart shows data flowing through connections — activity dots on lines
- Post-factum: every action traces back to the user prompt that caused it — "I said X, here's everything that happened"

      IMPORTANT: this context may or may not be relevant to your tasks. You should not respond to this context unless it is highly relevant to your task.
