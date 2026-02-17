# Agents.Security UX Design Document
## AI Environment Gateway & Intelligent Shield

**Version:** 1.0
**Date:** February 8, 2026
**Design System:** Dark Sentinel
**Document Type:** Comprehensive UX Specification

---

## TABLE OF CONTENTS

1. [Design Philosophy](#1-design-philosophy)
2. [Design System: Dark Sentinel](#2-design-system-dark-sentinel)
3. [Screen 1: Dashboard (Activity Monitor)](#3-screen-1-dashboard-activity-monitor)
4. [Screen 2: Firewall Settings](#4-screen-2-firewall-settings)
5. [Screen 3: Agent Management](#5-screen-3-agent-management)
6. [Screen 4: Weekly Reports](#6-screen-4-weekly-reports)
7. [Screen 5: Settings](#7-screen-5-settings)
8. [Component: Approval Cards](#8-component-approval-cards)
9. [Viral Mechanics & Engagement Patterns](#9-viral-mechanics--engagement-patterns)
10. [Animation Specification](#10-animation-specification)
11. [Responsive Behavior & Platforms](#11-responsive-behavior--platforms)
12. [Accessibility](#12-accessibility)
13. [Onboarding Flow](#13-onboarding-flow)
14. [Notification Channel Integration](#14-notification-channel-integration)

---

## 1. Design Philosophy

### Core Principle: Firewall, Not Configuration

Agents.Security is a **firewall**. The user installs it, it runs, and it protects. The entire design philosophy rejects the configuration-heavy paradigm of enterprise access control tools (Cerbos, Permit.io, BeyondTrust) that require users to write policies, define roles, or understand authorization models.

Instead, Agents.Security borrows its interaction model from consumer security products: install, set a sensitivity level, and respond to alerts. The product monitors AI agent activity in real time, makes autonomous decisions about routine access, and escalates genuinely ambiguous or high-risk requests to the user for approval.

### The SysInternals DNA

User research validated that the strongest positive response came from participants who described the experience as "SysInternals Process Monitor, but for AI." That product philosophy -- radical transparency of system activity, presented in a consumable stream -- is the foundation of the Agents.Security dashboard. The critical difference is that Agents.Security wraps that transparency in a consumer-grade visual skin: dark, cinematic, and designed to trigger the feeling of being in command of a sophisticated system.

### Dopamine Model

The engagement model is built on three psychological levers:

1. **Mastery**: Users see threats being handled. The counter ticks up. They feel protected and knowledgeable.
2. **Shock value**: Periodic transparency about what AI agents attempted to access (and was blocked) creates shareable moments.
3. **Social proof**: Weekly reports with community percentile comparisons ("You blocked more threats than 73% of Agents.Security users") create both validation and viral sharing.

### Zero-Configuration Security

The only user-facing configuration is a sensitivity slider from 1 to 10. Everything else -- rules, patterns, threat classification -- is computed by Agents.Security from the user's approval/denial history and behavioral analysis. Users who want to see the internals can toggle open a "Learned Rules" panel, but this is hidden by default and never required.

---

## 2. Design System: Dark Sentinel

### 2.1 Color Palette

#### Foundation

| Token | Hex | Usage |
|---|---|---|
| `--bg-primary` | `#0A0E1A` | Application background, base layer |
| `--bg-secondary` | `#111827` | Card backgrounds, panel fills |
| `--bg-tertiary` | `#1F2937` | Elevated surfaces, hover states |
| `--bg-glass` | `rgba(17, 24, 39, 0.7)` | Glassmorphism panels (with backdrop-filter) |
| `--border-subtle` | `rgba(255, 255, 255, 0.06)` | Panel borders, dividers |
| `--border-active` | `rgba(255, 255, 255, 0.12)` | Focused or active element borders |

#### Risk Semantics

| Token | Hex | Meaning |
|---|---|---|
| `--risk-safe` | `#10B981` | Allowed actions, healthy status, trust confirmed |
| `--risk-moderate` | `#F59E0B` | Moderate risk, requires attention, escalated actions |
| `--risk-blocked` | `#EF4444` | Blocked actions, denied requests, high threat |
| `--risk-pending` | `#8B5CF6` | Awaiting user decision, escalated for approval |

Each risk color has three derived variants:

- **Glow**: Used for icon backgrounds and status pulses. Achieved by applying the color at 15% opacity as a radial gradient behind the element.
- **Badge fill**: The color at 12% opacity as a background with the full color as text.
- **Border accent**: The color at 30% opacity as a 1px border.

#### Text Hierarchy

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#F9FAFB` | Headlines, primary content, counters |
| `--text-secondary` | `#9CA3AF` | Descriptions, timestamps, labels |
| `--text-tertiary` | `#6B7280` | Disabled states, placeholder text |
| `--text-accent` | `#60A5FA` | Links, interactive text, emphasis |

### 2.2 Typography

| Role | Font | Weight | Size | Line Height | Tracking |
|---|---|---|---|---|---|
| Display (counters, hero stats) | JetBrains Mono | 700 | 48px | 1.0 | -0.02em |
| Heading 1 | Inter | 700 | 28px | 1.2 | -0.02em |
| Heading 2 | Inter | 600 | 22px | 1.3 | -0.01em |
| Heading 3 | Inter | 600 | 18px | 1.4 | 0 |
| Body | Inter | 400 | 15px | 1.6 | 0 |
| Body small | Inter | 400 | 13px | 1.5 | 0.01em |
| Mono (code, IDs, hashes) | JetBrains Mono | 400 | 13px | 1.5 | 0 |
| Label | Inter | 500 | 11px | 1.0 | 0.05em |

Labels use uppercase with wide tracking for category headers, badge text, and metadata.

### 2.3 Glassmorphism Specification

All card and panel surfaces use the following glassmorphism treatment:

```
background: rgba(17, 24, 39, 0.7);
backdrop-filter: blur(20px) saturate(1.2);
-webkit-backdrop-filter: blur(20px) saturate(1.2);
border: 1px solid rgba(255, 255, 255, 0.06);
border-radius: 16px;
```

**Elevation levels:**

- **Level 0 (flush)**: No shadow. Used for inline elements within cards.
- **Level 1 (card)**: `box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3)`. Standard card elevation.
- **Level 2 (modal/popover)**: `box-shadow: 0 8px 48px rgba(0, 0, 0, 0.5)`. Modals, dropdown menus, approval cards.
- **Level 3 (alert)**: `box-shadow: 0 0 0 1px var(--risk-color), 0 8px 48px rgba(risk-color, 0.25)`. Used for active approval cards with a colored ring matching the risk level.

### 2.4 Spacing & Layout

Base unit: 4px. All spacing is expressed as multiples.

| Token | Value | Usage |
|---|---|---|
| `--space-xs` | 4px | Inline icon gaps, tight padding |
| `--space-sm` | 8px | Badge padding, compact list gaps |
| `--space-md` | 16px | Card internal padding, standard gaps |
| `--space-lg` | 24px | Section spacing, card margins |
| `--space-xl` | 32px | Major section divisions |
| `--space-2xl` | 48px | Page-level vertical rhythm |

Maximum content width: 1280px, centered. Side padding: 24px on desktop, 16px on mobile.

### 2.5 Border Radius

| Element | Radius |
|---|---|
| Cards, panels | 16px |
| Buttons (large) | 12px |
| Buttons (small), badges | 8px |
| Avatars, icons | 50% (circle) |
| Input fields | 10px |
| Tooltips | 8px |

### 2.6 Iconography

Primary icon set: Lucide (open source, consistent stroke weight). Icons are rendered at 20px with 1.5px stroke by default, 16px at 1.5px stroke for inline/compact contexts.

Agent icons are unique per registered agent: each agent type (Claude Code, OpenClaw, Cursor, custom) has a distinct silhouette icon rendered inside a 32px circle with the agent's trust-derived color as background.

---

## 3. Screen 1: Dashboard (Activity Monitor)

### 3.1 Overview

The Dashboard is the hero screen of Agents.Security. It is the first screen users see after onboarding and the screen they return to most frequently. Its purpose is threefold: (1) convey real-time protection status at a glance, (2) stream AI agent activity with full transparency, and (3) surface pending approvals that require user action.

The screen is organized into three vertical zones: the Shield Status Bar at the top, the Stats Counter Bar immediately below, and the Activity Feed occupying the remaining viewport. When pending approvals exist, a Pending Approvals section inserts itself between the Stats Bar and the Activity Feed, pushing the feed down.

### 3.2 Shield Status Bar

**Position:** Fixed at the top of the dashboard viewport, spanning full width.
**Height:** 72px.

**Layout (left to right):**

1. **Shield Icon** (48px): A geometric shield glyph rendered as an SVG. The shield has three visual states:
   - **Active (green)**: Steady slow pulse animation (see Section 10). Indicates Agents.Security is running, all agents monitored, no pending issues.
   - **Attention (amber)**: Faster pulse with amber glow. Indicates pending approvals awaiting user decision.
   - **Alert (red)**: Rapid pulse with red glow and subtle screen-edge vignette. Indicates a high-severity event was just blocked or a critical approval is overdue.

2. **Status Text**: To the right of the shield icon, two lines:
   - Line 1 (Heading 3, `--text-primary`): Dynamic status message. Examples: "All Systems Protected", "2 Actions Pending Your Review", "Critical Access Blocked".
   - Line 2 (Body small, `--text-secondary`): "Monitoring 3 agents across 7 services" (dynamic count).

3. **Quick Actions** (right-aligned): A row of icon buttons:
   - Pause monitoring (pause icon, toggles to play)
   - Notification bell with unread badge
   - Settings gear

**Visual treatment:** The status bar sits on a `--bg-secondary` surface with a subtle gradient that transitions to `--bg-primary` at the bottom edge, creating visual separation from the content below without a hard line.

### 3.3 Stats Counter Bar

**Position:** Directly below the Shield Status Bar.
**Height:** Auto (approximately 96px).
**Layout:** Horizontal row of four stat cards, equally spaced, each in a glassmorphism container.

Each stat card contains:

| Stat | Color | Icon |
|---|---|---|
| Allowed | `--risk-safe` (#10B981) | Check circle |
| Blocked | `--risk-blocked` (#EF4444) | Shield-off |
| Escalated | `--risk-moderate` (#F59E0B) | Arrow-up-circle |
| Pending | `--risk-pending` (#8B5CF6) | Clock |

**Card anatomy:**

```
[Icon 20px, colored]  [Label: "ALLOWED", uppercase, --text-secondary, Label type]
                      [Count: "1,247", JetBrains Mono 700, 32px, --text-primary]
                      [Subtext: "today" or "3 new", Body small, --text-tertiary]
```

**Counter animation:** Numbers use an odometer-style animation. When a new event occurs, the relevant counter digit rolls upward like a mechanical counter. Each digit animates independently with a 50ms stagger. Duration: 400ms with an ease-out curve. The counter card briefly flashes its accent color glow (200ms fade-in, 800ms fade-out) on increment.

**Time range toggle:** A small segmented control beneath the stats bar allows switching between "Today", "This Week", "All Time". Switching triggers all four counters to animate from their current values to the new values.

### 3.4 Pending Approvals Section

**Visibility:** This section is only visible when one or more actions are awaiting user approval. When no approvals are pending, the Activity Feed begins immediately after the Stats Counter Bar.

**Header:** "PENDING APPROVALS" in Label type, with a purple dot indicator and count badge.

**Layout:** Horizontal scrollable row of Approval Cards (see Section 8 for full card specification). On desktop, up to three cards are visible simultaneously. On mobile, one card is visible with horizontal swipe.

**Entry animation:** When a new approval arrives, the card slides in from the right with a 300ms ease-out animation and the purple counter in the Stats Bar increments with its odometer animation simultaneously.

**Exit animation:** When the user acts on an approval (Allow, Deny, or timer expiry), the card collapses horizontally (width animates to 0 over 250ms) and remaining cards shift to fill the gap.

### 3.5 Activity Feed

**Position:** Below the Pending Approvals section (or directly below Stats Counter Bar if no approvals pending). Scrollable, occupying remaining viewport.

**Feed architecture:** A real-time, reverse-chronological stream of every action taken by every monitored AI agent. New entries appear at the top with a slide-down animation, pushing existing entries down.

#### Row Anatomy (Collapsed State)

Each row is 64px tall on desktop, rendered as a glassmorphism strip at Level 0 elevation (no shadow, flush within the feed container). Rows are separated by 1px `--border-subtle` dividers.

**Layout (left to right, vertically centered):**

1. **Agent Icon** (32px circle): Color-coded by agent identity. Displays the agent's silhouette icon.

2. **Action Description Block** (flex-grow):
   - Line 1 (Body, `--text-primary`): `[Agent Name]` `[action verb]` `[resource]`
     - Agent Name: Bold (Inter 600), colored by agent identity.
     - Action verb: Regular weight, `--text-secondary`. Examples: "read", "wrote to", "called", "requested access to", "queried", "deleted", "sent via".
     - Resource: Mono type (JetBrains Mono), `--text-accent`. Examples: "Gmail / Inbox", "~/.ssh/id_rsa", "Coinbase API / balance", "Slack #general".
   - Line 2 (Body small, `--text-tertiary`): Contextual detail. Example: "Subject: 'Password reset for Coinbase'" or "Tool: file_read, Path: /etc/passwd"

3. **Risk Badge** (right-aligned, before verdict):
   - Compact pill badge.
   - Background: risk color at 12% opacity.
   - Text: risk color at 100%.
   - Text content: "LOW", "MED", "HIGH", "CRIT".
   - Size: Label type, 6px vertical padding, 10px horizontal padding, 8px radius.

4. **Verdict Badge** (right-aligned, after risk):
   - Same pill format as risk badge.
   - Content and color by verdict:
     - "ALLOWED" -- green
     - "BLOCKED" -- red
     - "ESCALATED" -- amber
     - "PENDING" -- purple
     - "AUTO-DENIED" -- red (lighter variant, with clock sub-icon indicating timeout)

5. **Timestamp** (right-aligned, last):
   - Body small, `--text-tertiary`.
   - Format: relative for recent ("2s ago", "5m ago"), absolute for older ("14:23:07").

#### Row Interaction: Expansion

Clicking any row expands it inline. The expansion animates open over 250ms (ease-out), pushing subsequent rows down. The expanded area is contained within the same glassmorphism strip, which gains Level 1 elevation and a subtle left border accent in the risk color (3px solid).

**Expanded content:**

Section A: Agents.Security Reasoning
- Header: "Agents.Security Analysis" (Heading 3)
- Body text: A natural-language explanation of why Agents.Security made this verdict. Written in first person from Agents.Security's perspective.
  - Example for ALLOWED: "This is a routine file read by Claude Code within your project directory. The file is a source code file with no sensitive content. This matches 147 similar operations I have observed from this agent."
  - Example for BLOCKED: "This agent attempted to read your SSH private key. Private cryptographic keys are classified as critical assets. No AI agent should access these under any sensitivity setting. This action was blocked automatically."
  - Example for ESCALATED: "Claude Code requested access to an email with the subject 'Your Coinbase verification code'. While this agent has permission to read work-related emails, this message contains a one-time authentication code for a financial service. I cannot determine intent with sufficient confidence and have escalated this to you for review."

Section B: Detected Threats
- Only shown if threats were detected (risk >= MED).
- A vertical list of threat indicators, each as a compact row:
  - Threat icon (16px, colored by severity)
  - Threat name (Body, bold): e.g., "Credential Exposure", "Financial Data Access", "Private Key Read", "OTP Interception"
  - Severity score: Rendered as a mini horizontal bar (80px wide, 6px tall) filled to the severity percentage in the risk color. Numeric score displayed to the right: "8.7 / 10".
  - Brief description (Body small, `--text-secondary`): One line explaining the threat.

Section C: Raw Details (collapsible, closed by default)
- Toggle link: "Show raw details"
- Contains: full tool name, full resource path, request payload (truncated with "show more"), response summary, MCP server identity, token scope used.
- All rendered in JetBrains Mono at 13px on a slightly darker background (`--bg-primary`).

#### Feed Controls

A toolbar above the feed provides:

1. **Search** (magnifying glass icon + expanding text input): Filters the feed in real-time. Searches across agent names, resources, action verbs, and threat names.

2. **Filter chips**: Horizontal scrollable row of toggle chips:
   - By verdict: "All", "Allowed", "Blocked", "Escalated", "Pending"
   - By agent: One chip per registered agent
   - By risk: "Any Risk", "Medium+", "High+", "Critical"

   Active filters are shown as filled chips (white text on `--bg-tertiary`). Inactive filters are outlined. Multiple filters are AND-combined. Selecting a filter smoothly fades out non-matching rows (200ms).

3. **Live/Paused toggle**: A small indicator showing whether the feed is streaming live or paused for inspection. When the user scrolls away from the top, the feed auto-pauses and a "Resume live feed" pill appears at the top.

#### Feed Empty State

When no activity has occurred (fresh install, no agents connected):

- Large shield icon (96px, `--text-tertiary`, subtle breathing animation)
- Heading: "No Activity Yet"
- Body: "Connect an AI agent to start monitoring. Agents.Security will show every action your AI takes in real time."
- CTA button: "Connect Your First Agent" (filled, `--text-accent` background)

### 3.6 Layout Composition

```
+------------------------------------------------------------------+
| [Shield Icon]  All Systems Protected                  [?] [B] [G] |
|                Monitoring 3 agents across 7 services              |
+------------------------------------------------------------------+
| [v] Allowed    [x] Blocked    [^] Escalated    [*] Pending       |
|     1,247           34              12               2            |
|     today          today           today           3 new          |
+------------------------------------------------------------------+
| PENDING APPROVALS (2)                                             |
| +------------------+ +------------------+ +----- (scrollable)     |
| | Approval Card 1  | | Approval Card 2  | |                      |
| +------------------+ +------------------+ +-----                  |
+------------------------------------------------------------------+
| [Search]  [All] [Allowed] [Blocked] [Escalated] [Claude] [OC]    |
+------------------------------------------------------------------+
| [CC] Claude Code read Gmail / Inbox         [MED] [ALLOWED]  3s  |
|      Subject: "Weekly team standup notes"                         |
+------------------------------------------------------------------+
| [OC] OpenClaw called Coinbase API / balance [HIGH] [BLOCKED] 12s  |
|      Tool: crypto_balance, Wallet: 0x7a3...                      |
+------------------------------------------------------------------+
| [CC] Claude Code wrote to ./src/index.ts    [LOW] [ALLOWED]  45s  |
|      Modified 12 lines in project directory                       |
+------------------------------------------------------------------+
|                        ... (scrollable)                           |
+------------------------------------------------------------------+
```

---

## 4. Screen 2: Firewall Settings

### 4.1 Design Principle

This screen is emphatically NOT an access control list editor. There are no rule tables, no policy languages, no resource pickers. The user's cognitive load should be equivalent to adjusting a thermostat. The single primary control is a sensitivity slider. Everything else on this page is informational or hidden behind progressive disclosure for power users.

### 4.2 Sensitivity Slider

**Position:** Top section of the screen, centered, high visual prominence.
**Width:** Full content width (max 600px), centered.

**Slider specification:**

- **Track**: 8px tall, rounded ends. The track is a gradient that transitions from `--risk-safe` (left, value 1) through `--risk-moderate` (center, value 5) to `--risk-blocked` (right, value 10).
- **Thumb**: 28px circle, white fill with a 2px border in the color corresponding to the current position on the gradient. Drop shadow: Level 1. On hover/drag, the thumb scales to 32px (150ms ease-out).
- **Value label**: Directly above the thumb, a floating badge shows the current numeric value (JetBrains Mono 700, 20px). The badge background is the gradient color at the current position. It appears on hover/drag and persists for 1 second after release, then fades out.
- **Range labels**: Below the track, left-aligned: "1 -- Relaxed" (Body small, `--risk-safe`). Right-aligned: "10 -- Maximum" (Body small, `--risk-blocked`). Center: "5 -- Balanced" (Body small, `--risk-moderate`).

**Behavioral mapping:**

The area below the slider shows a dynamic explainer that updates as the slider is dragged. This is a horizontal three-column layout:

| Column | Header | Content (varies by slider position) |
|---|---|---|
| Auto-Allow (green zone) | "Automatically Allowed" | Description of what passes through without user intervention at this sensitivity level |
| Escalate (amber zone) | "Escalated to You" | Description of what Agents.Security will flag for your review |
| Auto-Block (red zone) | "Automatically Blocked" | Description of what Agents.Security blocks without asking |

**Example at sensitivity 5 (Balanced):**

- Auto-Allow: "Reading project files, running build commands, accessing work-related emails, querying non-sensitive APIs."
- Escalate: "Accessing financial emails, reading files outside your project, first-time API access, any action by low-trust agents."
- Auto-Block: "Reading SSH keys, accessing crypto wallets, password or OTP interception, sending data to unknown endpoints."

**Example at sensitivity 2 (Relaxed):**

- Auto-Allow: "Most file operations, email reading, API calls to connected services, browser automation within trusted sites."
- Escalate: "Accessing cryptocurrency wallets, reading private keys, first-time access to financial APIs."
- Auto-Block: "Exfiltrating credentials, accessing OTP/2FA codes, sending bulk data to unrecognized domains."

**Example at sensitivity 9 (Strict):**

- Auto-Allow: "Reading files within the active project directory."
- Escalate: "Any file read outside the project, all email access, all API calls, all network requests, any action by any agent not previously approved for that exact operation."
- Auto-Block: "Private key access, credential file reads, financial data access, file deletions, system command execution."

The transition between states uses a 200ms crossfade on the text content as the slider moves.

### 4.3 Protection Overview

Below the sensitivity section, a card titled "How Agents.Security Protects You" provides a static explainer of the three-tier system:

**Visual:** Three horizontal bars stacked vertically, each with an icon, color, and description.

1. **Green bar** (check-circle icon): "Auto-Allow -- Routine, low-risk actions that match established patterns are allowed instantly. You will not be interrupted."
2. **Amber bar** (alert-triangle icon): "Escalate -- Actions that are unusual, involve sensitive resources, or cannot be confidently assessed are sent to you for approval. You decide."
3. **Red bar** (shield-off icon): "Auto-Block -- Dangerous actions like accessing private keys, intercepting authentication codes, or exfiltrating data are blocked immediately. Always."

Each bar is a rounded rectangle in the respective color at 10% opacity with a left border accent at full color.

### 4.4 Learned Rules Section

**Default state:** Hidden. A text link at the bottom of the page reads "Show learned rules (advanced)".

**Expanded state:** Toggling reveals a section with a warning header: "These rules were created automatically from your past decisions. Editing them is not recommended unless you understand the implications."

**Rule list:** A vertical list of rules, each displayed as a compact card:

```
[Agent icon] [Agent name] can [verb] [resource pattern]     [Risk: LOW]  [Source: Your decision on Jan 15]
                                                             [Toggle: ON/OFF]
```

- Agent icon and name identify which agent the rule applies to.
- Verb: "read", "write", "execute", "call", "access".
- Resource pattern: Displayed in mono type. Examples: "Gmail / subjects matching 'standup'", "./src/**/*", "Slack API / post to #general".
- Risk assessment: The risk level Agents.Security assigns to this class of action.
- Source: How the rule was created. Always one of: "Your decision on [date]" (user approved/denied a specific action and Agents.Security generalized), "Agents.Security default" (built-in rule), or "Pattern detected" (Agents.Security observed repeated safe behavior and auto-generated).
- Toggle: A simple on/off switch. Turning off a rule means Agents.Security will escalate matching actions instead of auto-deciding.

**Rule deletion:** Swiping left (mobile) or hovering to reveal a trash icon (desktop) allows deleting a learned rule. Deletion is confirmed with a brief inline confirmation ("Rule removed. Actions matching this pattern will be escalated.").

**There is no "Add Rule" button.** Rules are only created by Agents.Security in response to user decisions or observed patterns. This is a core design principle.

---

## 5. Screen 3: Agent Management

### 5.1 Purpose

This screen provides a profile view of each AI agent connected to Agents.Security. It answers: "Which AI agents are accessing my stuff, how much do I trust them, and what have they been doing?"

### 5.2 Agent Card Grid

**Layout:** Responsive grid. Desktop: 2 columns. Tablet: 2 columns. Mobile: 1 column.

Each agent is represented by a card (glassmorphism Level 1, 16px radius).

#### Card Anatomy

**Header zone** (top 80px):

- **Agent icon** (48px circle, left): Unique silhouette per agent type. Background color derived from the agent's trust score (green spectrum for high trust, amber for moderate, red for low).
- **Agent name** (Heading 2, right of icon): e.g., "Claude Code", "OpenClaw", "Cursor AI".
- **Agent type badge** (Label, below name): e.g., "CODING ASSISTANT", "GENERAL AGENT", "BROWSER AGENT".
- **Connection status** (right-aligned): Green dot + "Connected" or gray dot + "Disconnected".

**Trust Score zone** (below header, 64px):

The trust score is a number from 0 to 100, computed by Agents.Security from the agent's behavioral history. It is NOT configurable by the user.

- **Trust bar**: A horizontal bar (full card width minus padding, 10px tall, rounded).
  - Background: `--bg-tertiary`.
  - Fill: Gradient from red (0) through amber (50) to green (100), clipped at the current trust score.
  - The fill animates to its position over 600ms (ease-out) when the card loads.
- **Score label**: Centered above the bar, the numeric score in JetBrains Mono 700, 28px, colored to match the bar fill endpoint.
- **Score descriptor**: Below the bar, centered, Body small, `--text-secondary`. Examples: "Excellent" (80-100), "Good" (60-79), "Moderate" (40-59), "Caution" (20-39), "Untrusted" (0-19).

**Trust score factors** (collapsible, default closed):
- Toggle: "How is this calculated?"
- Expanded content: A vertical list of factors with contribution bars:
  - "Historical compliance: 94%" (thin green bar)
  - "Sensitive data handling: 78%" (thin amber bar)
  - "Known vulnerabilities: 2 active CVEs" (thin red bar)
  - "Time connected: 45 days" (thin blue bar)
  - "Escalation rate: 3.2%" (thin green bar)

**Stats zone** (below trust, three-column layout):

| Stat | Value | Visual |
|---|---|---|
| Total Requests | "3,847" | JetBrains Mono, `--text-primary` |
| Blocked | "34" | JetBrains Mono, `--risk-blocked` |
| Block Rate | "0.9%" | JetBrains Mono, colored by rate (green if <2%, amber if 2-10%, red if >10%) |

**Action zone** (bottom of card, 48px):

- "View Activity" link (text button, `--text-accent`): Navigates to Dashboard with this agent pre-filtered.
- "Disconnect" link (text button, `--risk-blocked`): Removes the agent from Agents.Security monitoring. Requires confirmation modal.

### 5.3 Security Advisories Panel

Below the agent grid, a section titled "Security Advisories" displays known CVEs and security issues for connected agents. This data is fetched from Agents.Security's threat intelligence service.

**Advisory card anatomy:**

```
+----------------------------------------------------------------------+
| [!] CVE-2026-25253                                    [CRITICAL 8.8] |
|     OpenClaw: One-Click Remote Code Execution                        |
|     Published: Feb 3, 2026                                           |
|     Status: UNPATCHED -- Affects your version (v2.1.4)               |
|     Recommendation: "Increase sensitivity to 8+ for this agent       |
|                       until patched."                                 |
|     [Learn More]                                                     |
+----------------------------------------------------------------------+
```

- Severity badge uses standard risk colors: CRITICAL (red), HIGH (red), MEDIUM (amber), LOW (green).
- Status indicates whether the user's installed version is affected.
- Recommendation is generated by Agents.Security and may suggest sensitivity adjustments, agent disconnection, or version updates.
- "Learn More" links to the CVE detail or vendor advisory.

Advisory cards with CRITICAL severity affecting the user's installed agent version have a persistent red left border accent and a subtle pulsing red glow.

### 5.4 Empty State (No Agents)

- Large connection icon (96px, `--text-tertiary`)
- Heading: "No Agents Connected"
- Body: "Agents.Security monitors AI agents that access your digital services. Connect your first agent to start."
- Instructional cards showing supported agent types with "Connect" buttons.

---

## 6. Screen 4: Weekly Reports

### 6.1 Design Concept

Weekly reports follow the Spotify Wrapped model: a dramatic, shareable summary of the user's AI security posture over the past seven days. The report is designed to be visually striking enough that users screenshot and share it on social media.

The report is presented as a full-screen, vertically scrollable experience with distinct sections separated by generous whitespace. Each section animates into view as the user scrolls (intersection observer triggers, 400ms slide-up + fade-in).

### 6.2 Report Header

**Full-width hero zone, 240px tall.**

- Background: Subtle radial gradient from `--bg-secondary` center to `--bg-primary` edges, with a very faint grid pattern overlay (opacity 0.03).
- Content (centered):
  - "Agents.Security WEEKLY REPORT" (Label type, `--text-secondary`, wide tracking)
  - Date range (Heading 2, `--text-primary`): "Jan 27 -- Feb 2, 2026"
  - "Your AI Security Summary" (Body, `--text-secondary`)
- The shield icon appears at the top center (64px) with a slow-spinning halo ring animation (one rotation per 8 seconds, `--risk-safe` color at 20% opacity).

### 6.3 Hero Stats Row

**Four stat blocks in a horizontal row (same layout as Dashboard Stats Bar but larger).**

Each block:
- Number: JetBrains Mono 700, 48px, `--text-primary`. Animates from 0 to final value via odometer animation on scroll-into-view (800ms duration, staggered 150ms per card left to right).
- Label: Label type, `--text-secondary`.
- Accent underline: 40px wide, 3px tall, in the stat's semantic color.

| Stat | Color |
|---|---|
| Total Actions Monitored | `--text-accent` (blue) |
| Threats Blocked | `--risk-blocked` |
| Actions Escalated | `--risk-moderate` |
| Approval Response Time (avg) | `--risk-pending` |

### 6.4 Top Blocked Threat (Dramatic Presentation)

**A single, high-impact card designed for maximum visual weight.**

- Card: Full content width, Level 2 elevation, red left border accent (4px), red glow background (subtle).
- Header: "BIGGEST THREAT BLOCKED THIS WEEK" (Label type, `--risk-blocked`).
- Threat name: Heading 1, `--text-primary`. Example: "Cryptocurrency Wallet Credential Extraction"
- Description: Body, `--text-secondary`. Example: "OpenClaw attempted to access your Coinbase API credentials stored in ~/.config/coinbase/api_key.json. This would have exposed your wallet to unauthorized transactions."
- Stats row within the card:
  - Risk score: "9.2 / 10" with filled bar
  - Agent: "OpenClaw" with icon
  - Date/time of event
  - Verdict: "AUTO-BLOCKED" in red badge

If no high-severity threats were blocked, this section instead shows a positive reinforcement card: "NO MAJOR THREATS THIS WEEK" with a green treatment and the message "Your AI agents operated within safe parameters all week. Agents.Security blocked [N] minor issues automatically."

### 6.5 Daily Activity Chart

**A stacked bar chart showing daily activity volume by verdict.**

- X-axis: Days of the week (Mon -- Sun), labeled with abbreviated day names.
- Y-axis: Action count, auto-scaled with horizontal grid lines at `--border-subtle`.
- Bar segments (bottom to top):
  - Green: Allowed actions
  - Amber: Escalated actions
  - Red: Blocked actions
- Each bar has 8px border-radius on top corners.
- Hovering a bar shows a tooltip with exact counts for each segment.
- Legend: Three horizontal items below the chart with colored circles and labels.

The chart container is a glassmorphism card at Level 1 elevation.

### 6.6 Verdict Distribution Pie Chart

**A donut chart showing the proportional breakdown of all verdicts.**

- Segments: Allowed (green), Blocked (red), Escalated (amber), Auto-Denied (dark red), Pending (purple -- should always be 0 by report time).
- Center of donut: Total action count (JetBrains Mono 700, 32px) with "total actions" label below.
- Segment labels: Positioned outside the donut with leader lines, showing percentage and count.
- On hover/tap, a segment scales up slightly (105%) and its label becomes primary text color.

Chart container: glassmorphism card at Level 1 elevation, placed side-by-side with the daily chart on desktop, stacked below on mobile.

### 6.7 Agent Behavior Scorecard

**A section showing each connected agent's weekly grade.**

Each agent gets a row:

```
+----------------------------------------------------------------------+
| [Agent Icon] Claude Code                                             |
|                                                                      |
|   Grade: A+                              Requests: 2,841             |
|   [==================================]   Blocked: 3 (0.1%)           |
|   Trust Delta: +2 this week              Escalated: 8 (0.3%)         |
|                                                                      |
|   Highlight: "Zero sensitive data access attempts"                   |
+----------------------------------------------------------------------+
```

**Grading scale:**

| Grade | Criteria | Color |
|---|---|---|
| A+ | Block rate < 0.5%, no HIGH+ threats, trust score > 85 | `--risk-safe` |
| A | Block rate < 1%, no CRIT threats, trust score > 70 | `--risk-safe` |
| B | Block rate < 3%, trust score > 50 | `--risk-safe` (lighter) |
| C | Block rate < 5%, trust score > 35 | `--risk-moderate` |
| D | Block rate < 10%, trust score > 20 | `--risk-moderate` (darker) |
| F | Block rate >= 10% or trust score <= 20 or CRIT threats | `--risk-blocked` |

The grade letter is displayed in JetBrains Mono 700, 48px, in the grade color, left-aligned within the row.

Trust delta is displayed as "+N" (green, up arrow) or "-N" (red, down arrow) indicating change from previous week.

Highlight is a one-line AI-generated summary of the most notable behavioral observation for the week.

### 6.8 Community Comparison

**The viral centerpiece of the report.**

A card with a bold statement:

```
+----------------------------------------------------------------------+
|                                                                      |
|   "You blocked more threats than 73% of Agents.Security users this week."     |
|                                                                      |
|   [============================..........] 73rd percentile            |
|                                                                      |
|   Average Agents.Security user: 21 blocks/week                                 |
|   You: 34 blocks/week                                                |
|                                                                      |
+----------------------------------------------------------------------+
```

- The percentile bar is a horizontal track with a marker at the user's position.
- The comparison sentence is generated dynamically and always positioned to make the user feel engaged:
  - High block count: "You blocked more threats than 73% of Agents.Security users." (Implied: you face more threats, Agents.Security is working hard for you.)
  - Low block count: "Your AI agents are better behaved than 89% of Agents.Security users." (Implied: you chose good agents.)
  - Either framing is positive and shareable.

### 6.9 Share Button

**Fixed at the bottom of the report, full-width CTA.**

- Button: Large (56px tall), full content width, `--bg-tertiary` background with white text.
- Text: "Share Your Agents.Security Report"
- Icon: Share/export icon on the right.
- Action: Generates a stylized image (1080x1920 for stories, 1200x675 for feed) containing the hero stats, grade, community percentile, and Agents.Security branding. Opens the native share sheet (mobile) or copies to clipboard with a download option (desktop).

The share image uses the Dark Sentinel palette and is designed to be immediately recognizable as an Agents.Security report on social feeds.

---

## 7. Screen 5: Settings

### 7.1 Layout

A single-column settings screen with grouped sections. Each section is a glassmorphism card with a section header.

### 7.2 Notification Channels

**Section header:** "Notification Channels"
**Description:** "Choose how Agents.Security reaches you for approval requests. Use a channel your AI agents cannot access."

Channel options are presented as selectable cards (radio behavior -- one primary, but multiple can be enabled for redundancy):

| Channel | Icon | Configuration |
|---|---|---|
| In-App | Bell icon | Always enabled (no configuration needed) |
| Telegram | Telegram icon | "Connect Telegram" button. Flow: generates a unique code, user sends it to @Agents.SecurityBot in Telegram. Connected state shows username and "Test" button. |
| Slack | Slack icon | "Connect Slack" button. OAuth flow to select workspace and channel. Connected state shows workspace name and channel. |
| WhatsApp | WhatsApp icon | "Connect WhatsApp" button. Flow: enter phone number, verify via code. Connected state shows number (partially masked). |
| Email | Envelope icon | "Connect Email" button. Enter email, verify via link. Connected state shows email (partially masked). |

Each channel card shows its connection status and a toggle to enable/disable it. At least one channel must remain active -- attempting to disable the last active channel shows an inline warning: "At least one notification channel must be active for Agents.Security to reach you."

**Security note** (displayed prominently): "Approval requests are sent to channels your AI agents cannot control. This prevents a compromised agent from approving its own actions."

### 7.3 Security Configuration

**Section header:** "Security"

All security options are presented as toggles with descriptions:

1. **Fail-Closed Mode** (toggle, default: ON)
   - Description: "When Agents.Security cannot reach you for approval, automatically deny the action. Turning this off means actions may be allowed if you do not respond."
   - Warning state: If toggled off, an amber inline warning appears: "Disabling fail-closed mode means AI agents may take actions without your explicit approval if you are unreachable."

2. **Response Filtering** (toggle, default: ON)
   - Description: "Scan AI agent responses for sensitive data before they leave your system. Catches passwords, API keys, and personal information in outbound data."

3. **Tamper Detection** (toggle, default: ON)
   - Description: "Monitor Agents.Security's own configuration files and audit logs for unauthorized modifications. Alerts you if any agent attempts to modify Agents.Security settings."

4. **Auto-Deny Timeout** (numeric input with stepper, default: 300 seconds)
   - Description: "How long to wait for your approval before automatically denying a pending action."
   - Range: 30 seconds to 3600 seconds (1 hour).
   - Display: Shows both seconds and a human-readable string ("5 minutes").

5. **Audit Log Retention** (dropdown, default: 90 days)
   - Options: 30 days, 90 days, 1 year, Forever.
   - Description: "How long Agents.Security keeps detailed records of all AI agent activity."

### 7.4 Audit Trail Integrity

**Section header:** "Audit Trail Integrity"

A card displaying the integrity status of the Agents.Security audit log.

- **Status indicator**: Green shield with checkmark if intact, red shield with X if compromised.
- **Last verified**: Timestamp of last integrity check.
- **Hash chain status**: "All [N] entries verified" or "[N] entries with integrity warnings".
- **Verification button**: "Verify Now" triggers an integrity check with a progress indicator.

Description: "Agents.Security maintains a cryptographically signed chain of all activity records. This verifies that no entries have been modified or deleted."

### 7.5 About Section

**Section header:** "About Agents.Security"

- Version number and build identifier
- "Check for Updates" button
- Link to changelog
- Link to documentation / knowledge base
- Link to privacy policy
- Link to open-source licenses
- "Export All Data" button (GDPR compliance)
- "Delete Account & Data" destructive action (red text, requires confirmation modal)

---

## 8. Component: Approval Cards

### 8.1 Overview

Approval Cards are the most critical interactive component in Agents.Security. They appear in two contexts: (1) the Pending Approvals section of the Dashboard, and (2) notification channel messages (Telegram, Slack, WhatsApp). The card must communicate enough context for the user to make a confident allow/deny decision in under 10 seconds.

### 8.2 Card Anatomy (In-App Version)

**Dimensions:** 380px wide (fixed on desktop, full-width on mobile), auto-height. Glassmorphism Level 2 elevation with a left border accent (4px) colored by risk level.

**Layout (top to bottom):**

#### Zone 1: Header (56px)

- **Agent icon** (32px circle, left)
- **Agent name** (Body, bold, `--text-primary`)
- **Timestamp** (Body small, `--text-tertiary`, right-aligned)
- **Risk score pill** (right-aligned, below timestamp): Compact pill showing numeric risk score (e.g., "Risk: 7.2") with background colored by risk tier.

#### Zone 2: Action Description (variable height)

- **Action verb + resource** (Heading 3, `--text-primary`):
  Example: "Read email: 'Coinbase password reset'"
- **Tool and target** (Body small, `--text-secondary`):
  Example: "Tool: gmail_read | Target: inbox message #4821"
- **Additional context** (Body small, `--text-secondary`, if available):
  Example: "This email contains a password reset link for your Coinbase account."

#### Zone 3: Risk Assessment Bar (32px)

A horizontal bar spanning the card width:
- Background: `--bg-tertiary`
- Fill: Gradient from green through amber to red, filled to the risk score percentage.
- The fill animates from 0 to its final width over 500ms on card appearance.
- Score value displayed at the fill endpoint.

#### Zone 4: Flagging Explanation (variable height)

- **Header**: "Why Agents.Security flagged this" (Label type, `--risk-moderate`)
- **Body text** (Body small, `--text-secondary`): Natural-language explanation.
  Example: "This email matches financial service patterns and contains authentication credentials. Allowing access would expose your Coinbase recovery mechanism to this AI agent."

#### Zone 5: Threat Badges (variable height)

A horizontal wrapping row of threat badges. Each badge is a compact pill:

- Background: `--risk-blocked` at 12% opacity.
- Text: `--risk-blocked` at 100%. Label type.
- Examples: "CREDENTIAL EXPOSURE", "FINANCIAL DATA", "OTP/2FA CODE", "PRIVATE KEY", "PII DETECTED".

Badges that are most severe pulse subtly (opacity oscillation between 80% and 100%, 2-second cycle).

#### Zone 6: Countdown Timer (24px)

- A thin progress bar at full width, colored `--risk-pending`.
- Depletes from right to left over the auto-deny timeout period.
- Time remaining displayed as text below: "Auto-deny in 4:32".
- When under 60 seconds, the bar color transitions to `--risk-blocked` and the text weight changes to bold.
- When under 10 seconds, the bar pulses.

#### Zone 7: Action Buttons (56px)

Three buttons in a horizontal row:

1. **DENY** (left):
   - Background: `--risk-blocked`.
   - Text: White, Inter 600, 15px.
   - Icon: X-circle, 18px, left of text.
   - Width: ~33% of card width.
   - Border-radius: 10px.
   - Hover: Brightness 1.1.
   - Keyboard shortcut hint: Subtle "D" in top-right corner of button.

2. **ALLOW ONCE** (center):
   - Background: `--text-accent` (#60A5FA).
   - Text: White, Inter 600, 15px.
   - Icon: Check-circle, 18px, left of text.
   - Width: ~33% of card width.
   - Border-radius: 10px.
   - Hover: Brightness 1.1.
   - Keyboard shortcut hint: "A".

3. **ALWAYS ALLOW** (right):
   - Background: transparent.
   - Border: 1px solid `--border-active`.
   - Text: `--text-secondary`, Inter 500, 13px.
   - Width: ~33% of card width.
   - Border-radius: 10px.
   - Hover: Background transitions to `--bg-tertiary`.
   - Keyboard shortcut hint: "S" (for "always", to avoid conflict with "A").

**Button behavior:**

- DENY: Immediately blocks the action. Card collapses with a red flash. The activity feed entry updates to "DENIED" verdict.
- ALLOW ONCE: Permits this specific action. Card collapses with a blue flash. Agents.Security does NOT create a learned rule from this decision.
- ALWAYS ALLOW: Permits this action AND creates a learned rule. A brief inline confirmation appears: "Agents.Security will remember this decision for similar actions by [agent name]." Card collapses with a green flash after 1.5 seconds.

### 8.3 Card Anatomy (Notification Channel Version)

The notification channel version (Telegram, Slack, WhatsApp) is a simplified text rendering of the same information, optimized for each platform's message format.

**Telegram format:**

```
--- Agents.Security APPROVAL REQUEST ---

Agent: Claude Code
Action: Read email
Resource: Gmail / "Coinbase password reset"
Risk: 7.2 / 10 [HIGH]

Why flagged: This email contains a password reset link
for your Coinbase account. Allowing access would expose
your financial account recovery mechanism.

Threats: CREDENTIAL EXPOSURE, FINANCIAL DATA

Auto-deny in: 5:00

[DENY]  [ALLOW ONCE]  [ALWAYS ALLOW]
```

The buttons are rendered as inline keyboard buttons (Telegram Bot API). DENY is marked with a red indicator where supported by the platform.

**Slack format:** Uses Slack Block Kit with sections, dividers, and button actions. Risk score is shown as a colored bar emoji sequence (green/amber/red blocks).

**WhatsApp format:** Plain text with interactive list buttons (WhatsApp Business API). Maximum three button options.

### 8.4 Card States

| State | Visual |
|---|---|
| Pending | Default appearance, countdown active |
| Approved (once) | Blue flash, card collapses, feed entry updates |
| Approved (always) | Green flash, brief rule confirmation, card collapses |
| Denied | Red flash, card collapses, feed entry updates |
| Auto-denied (timeout) | Card fades to 50% opacity, "Auto-denied" stamp overlays, collapses after 3s |
| Expired (stale) | Grayed out, non-interactive, "Expired" label |

---

## 9. Viral Mechanics & Engagement Patterns

### 9.1 Threat Counter (Persistent, Always Visible)

The threat counter is a persistent element visible across all screens (except during onboarding). It appears in the top navigation bar or status bar area.

**Format:** "Threats Blocked: [count]" rendered in JetBrains Mono 600.

**Animation:** The counter uses the same odometer-roll animation as the Dashboard stats. When a threat is blocked in real-time, the relevant digit(s) roll upward. A brief red flash (150ms) accompanies each increment.

**Psychological purpose:** The constantly incrementing counter creates a tangible, quantified sense of protection. Users see the number grow over days and weeks, reinforcing the value of Agents.Security. It is analogous to an antivirus's "threats blocked" counter -- a proven engagement mechanic in consumer security software.

### 9.2 Transparency Shocks

At configurable intervals (default: weekly), Agents.Security generates a "transparency moment" -- a notification or in-app card that highlights a particularly surprising or alarming action that was blocked.

**Example:**

```
+----------------------------------------------------------------------+
| DID YOU KNOW?                                                        |
|                                                                      |
| Last Tuesday, OpenClaw tried to read the contents of                 |
| ~/.config/metamask/vault.json -- your MetaMask wallet                |
| encryption key.                                                      |
|                                                                      |
| Agents.Security blocked this automatically.                                    |
|                                                                      |
| [View Details]               [Share This]                            |
+----------------------------------------------------------------------+
```

These moments are selected by Agents.Security's analysis engine based on the highest discrepancy between the severity of the blocked action and the user's likely awareness (i.e., things the user probably did not know their AI agent tried to do).

### 9.3 Weekly Shareable Report Cards

Covered in detail in Section 6. The share image format is optimized for:
- Instagram/TikTok Stories: 1080x1920, vertical, key stats in top 60%.
- Twitter/X Feed: 1200x675, horizontal, all stats visible.
- LinkedIn: 1200x627, professional framing.

All share images include the Agents.Security logo, a "Protected by Agents.Security" watermark, and a QR code or short link for recipients to install Agents.Security.

### 9.4 Community Percentile System

All Agents.Security users (with anonymized, aggregated data) contribute to a global statistics pool. Individual users see their position relative to the community:

- "Threats blocked this week" percentile
- "Average response time to approvals" percentile
- "Agent trust score" percentile (average across agents)

These percentiles are prominently featured in weekly reports and occasionally surfaced as in-app nudges: "You responded to approval requests faster than 91% of Agents.Security users this week."

### 9.5 Achievement System (Subtle, Not Gamified)

Agents.Security does not use traditional gamification (badges, levels, streaks). Instead, it uses milestone acknowledgments that feel like security accomplishments:

- "1,000 actions monitored" -- "Agents.Security has analyzed over 1,000 AI agent actions on your behalf."
- "First threat blocked" -- shown after the first auto-block, with educational context.
- "30-day streak" -- "Agents.Security has protected your digital assets continuously for 30 days."
- "Perfect week" -- "All AI agent activity this week was within safe parameters."

These appear as subtle toast notifications (slide in from bottom-right, auto-dismiss after 5 seconds) and are logged in the Weekly Report.

---

## 10. Animation Specification

All animations target 60fps. Hardware-accelerated properties (transform, opacity) are preferred over layout-triggering properties (width, height, top, left).

### 10.1 Shield Pulse

- **Trigger:** Continuous while Agents.Security is active.
- **Animation:** The shield icon scales between 1.0 and 1.04 on a sine curve.
- **Duration per cycle:**
  - Active (green): 3000ms
  - Attention (amber): 1500ms
  - Alert (red): 800ms
- **Glow:** A radial gradient behind the shield icon pulses opacity between 0.1 and 0.25 in sync with the scale animation. The glow color matches the shield state color.
- **Implementation:** CSS `@keyframes` with `transform: scale()` and `opacity` on the glow pseudo-element.

### 10.2 Counter Odometer

- **Trigger:** When a stat value changes.
- **Animation:** Each digit is a vertical strip containing 0-9. The strip translates vertically to reveal the new digit. Direction: upward (new value rolls in from below).
- **Duration:** 400ms per digit.
- **Stagger:** 50ms between digits (rightmost digit animates first).
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` (fast start, smooth deceleration).
- **Flash:** The stat card background flashes its accent color at 10% opacity (200ms fade-in, 600ms fade-out), triggered simultaneously with the digit animation.

### 10.3 Threat Flash

- **Trigger:** When a HIGH or CRITICAL action is blocked in real-time.
- **Animation sequence:**
  1. Screen edges briefly flash red (a 2px vignette border that fades from 0 to 0.3 opacity and back over 400ms).
  2. The relevant activity feed row slides in with a red glow that fades over 1000ms.
  3. The threat counter increments with its odometer animation.
  4. If the Dashboard is not visible, the nav item for Dashboard shows a red notification badge.
- **Easing:** `ease-out` for all sub-animations.

### 10.4 Card Expansion (Activity Feed Row)

- **Trigger:** User clicks/taps a feed row.
- **Animation:** `max-height` transitions from the collapsed row height (64px) to auto (measured via JavaScript, then applied as a fixed value). Simultaneously, `opacity` of the expanded content transitions from 0 to 1.
- **Duration:** 250ms.
- **Easing:** `cubic-bezier(0.4, 0, 0.2, 1)` (Material standard easing).

### 10.5 Approval Card Entry/Exit

- **Entry:** Card translates from `translateX(100%)` to `translateX(0)` with opacity 0 to 1.
  - Duration: 300ms. Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Exit (user action):** Card scales from `scale(1)` to `scale(0.95)`, opacity 1 to 0, with a colored flash overlay (color depends on action).
  - Duration: 250ms. Easing: `ease-out`.
- **Exit (timeout):** Card fades to 50% opacity over 500ms, "AUTO-DENIED" stamp fades in, then the entire card fades out over 500ms after a 3-second hold.

### 10.6 Risk Score Bar Fill

- **Trigger:** When a risk score bar becomes visible (card mount, scroll into view).
- **Animation:** The fill width transitions from 0% to the target percentage.
- **Duration:** 500ms.
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)`.

### 10.7 Weekly Report Scroll Reveals

- **Trigger:** Each report section crosses the 20% viewport threshold (Intersection Observer).
- **Animation:** The section translates from `translateY(30px)` to `translateY(0)` with opacity 0 to 1.
- **Duration:** 400ms.
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Stagger:** If multiple child elements within a section need to animate (e.g., stat cards), each child is staggered by 100ms.

### 10.8 Sensitivity Slider Feedback

- **Trigger:** User drags the slider.
- **Animation:** The three-column explainer text below the slider crossfades between states as the value changes. Old text fades to opacity 0, new text fades from opacity 0 to 1.
- **Duration:** 200ms per transition.
- **Easing:** `ease-in-out`.
- **Thumb glow:** The slider thumb acquires a subtle glow (box-shadow in the gradient color at the current position) that animates color as the thumb is dragged.

---

## 11. Responsive Behavior & Platforms

### 11.1 Breakpoints

| Name | Range | Layout |
|---|---|---|
| Desktop | >= 1280px | Full layout, multi-column grids, side-by-side charts |
| Tablet | 768px -- 1279px | Reduced columns, stacked charts, compact cards |
| Mobile | < 768px | Single column, full-width cards, bottom navigation |

### 11.2 Navigation

**Desktop/Tablet:** Left sidebar navigation (56px wide collapsed, 240px expanded). Navigation items: Dashboard, Firewall Settings, Agents, Weekly Report, Settings. Each item has an icon and label. Active item is highlighted with a left border accent in `--text-accent` and a subtle background fill.

**Mobile:** Bottom tab bar (56px tall, 5 items). Icons only, with labels below. Active tab uses `--text-accent` color for both icon and label. The tab bar sits above the system home indicator area.

### 11.3 Platform-Specific Notes

**Desktop (Web):**
- Full keyboard navigation support.
- Approval card keyboard shortcuts (D for Deny, A for Allow Once, S for Always Allow).
- Right-click context menu on activity feed rows with options: "Copy details", "View agent", "Report false positive".

**Mobile (iOS/Android):**
- Approval cards support swipe gestures: swipe left for Deny (red reveal), swipe right for Allow Once (blue reveal). Long-press for Always Allow.
- Pull-to-refresh on the activity feed.
- Haptic feedback on approval actions (medium impact on iOS, vibration effect on Android).
- Status bar area uses `--bg-primary` color for seamless integration.

**Notification channels (Telegram/Slack/WhatsApp):**
- Approval cards adapt to each platform's interactive message format.
- Response is processed within 2 seconds and confirmed with an edited message showing the outcome.

---

## 12. Accessibility

### 12.1 WCAG 2.2 AA Compliance

All interactive elements meet WCAG 2.2 Level AA requirements.

### 12.2 Color Contrast

All text meets minimum contrast ratios against the dark background:
- `--text-primary` (#F9FAFB) on `--bg-primary` (#0A0E1A): Ratio 18.3:1 (exceeds AAA).
- `--text-secondary` (#9CA3AF) on `--bg-primary` (#0A0E1A): Ratio 7.2:1 (exceeds AA).
- `--text-tertiary` (#6B7280) on `--bg-primary` (#0A0E1A): Ratio 4.1:1 (meets AA for large text).
- Risk colors on their respective badge backgrounds: All meet 4.5:1 minimum.

### 12.3 Motion Sensitivity

- All animations respect `prefers-reduced-motion`. When this media query matches:
  - Shield pulse is replaced with a static icon.
  - Counter odometer is replaced with an instant value swap.
  - Card expansions and scroll reveals use opacity-only transitions (no transform).
  - Threat flash is replaced with a persistent red border (no flash animation).

### 12.4 Screen Reader Support

- All icons have `aria-label` attributes.
- Activity feed rows use `role="row"` within a `role="table"` structure with proper column headers.
- Approval cards use `role="alertdialog"` with `aria-describedby` linking to the risk explanation.
- Risk scores are announced as "[score] out of 10, [severity level]".
- Countdown timers use `aria-live="polite"` with announcements at 1-minute intervals and `aria-live="assertive"` at 30 seconds remaining.
- Color-coded information always has a text or icon alternative (verdict badges include text, not just color).

### 12.5 Keyboard Navigation

- Tab order follows visual reading order: top to bottom, left to right.
- Activity feed rows are focusable. Enter/Space expands them.
- Approval card buttons are focusable with visible focus rings (2px solid `--text-accent`, 2px offset).
- Slider is operable with arrow keys (Left/Right for -1/+1, Page Up/Down for -2/+2, Home/End for min/max).
- Escape closes any expanded panel, modal, or dropdown.

---

## 13. Onboarding Flow

### 13.1 Design Principle

Onboarding must take under 60 seconds and require zero technical knowledge. The user should go from installation to active monitoring with minimal friction.

### 13.2 Step 1: Welcome (5 seconds)

**Full-screen, centered content.**

- Agents.Security logo (animated shield materializing from particles, 2-second animation, plays once).
- Headline: "Your AI Firewall" (Heading 1, `--text-primary`).
- Subheadline: "Agents.Security watches what your AI agents do and stops them when they cross the line." (Body, `--text-secondary`).
- CTA: "Get Started" (large button, `--text-accent` background, white text).

### 13.3 Step 2: Set Sensitivity (15 seconds)

**Full-screen with the sensitivity slider centered.**

- Headline: "How strict should Agents.Security be?" (Heading 1).
- The sensitivity slider (same component as Firewall Settings, see Section 4.2) with the three-column explainer visible.
- The slider defaults to position 5 (Balanced).
- Subtext: "You can change this anytime. Most users start at 5." (Body small, `--text-secondary`).
- CTA: "Continue" (button).

### 13.4 Step 3: Connect a Notification Channel (20 seconds)

**Full-screen with channel options.**

- Headline: "How should Agents.Security reach you?" (Heading 1).
- Subheadline: "When AI does something unusual, Agents.Security will ask you what to do." (Body, `--text-secondary`).
- Channel cards (same as Settings, Section 7.2) with "Connect" actions.
- "Skip for now -- use in-app notifications" text link at bottom.
  - If skipped, in-app notifications are enabled by default.

### 13.5 Step 4: Connect First Agent (20 seconds)

**Full-screen with agent connection instructions.**

- Headline: "Connect your AI agent" (Heading 1).
- Subheadline: "Agents.Security works with Claude Code, OpenClaw, Cursor, and any MCP-compatible agent." (Body, `--text-secondary`).
- Connection method cards:
  - **Auto-detect**: "Agents.Security detected [Agent Name] running on this system. Tap to connect." (Shown only if an agent is detected.)
  - **MCP Configuration**: "Add Agents.Security as an MCP middleware. Copy this configuration:" followed by a copy-ready code block.
  - **API Token**: "Paste your agent's API token to route it through Agents.Security."
- Each method has a step count indicator: "1 step", "2 steps".
- "I will do this later" text link at bottom.

### 13.6 Step 5: Dashboard (immediate)

After completing (or skipping) any step, the user lands on the Dashboard. If no agent is connected, the Dashboard shows the empty state (Section 3.6) with a prominent "Connect an Agent" card.

The first time an agent action is observed, a brief celebratory moment occurs: the shield icon flashes green, the stats counter increments for the first time, and a toast notification reads: "Agents.Security is now monitoring [Agent Name]. You will see every action it takes right here."

---

## 14. Notification Channel Integration

### 14.1 Architecture

Agents.Security treats notification channels as out-of-band communication paths: channels that the monitored AI agents cannot access or intercept. This is a security architecture decision, not just a UX convenience. If an AI agent has been compromised or is behaving maliciously, it cannot approve its own actions because the approval request is delivered through a channel the agent does not control.

### 14.2 Telegram Integration

**Bot identity:** @AgentsSecurityBot (verified).

**Connection flow:**
1. User clicks "Connect Telegram" in Agents.Security settings.
2. Agents.Security generates a unique 6-digit linking code with a 10-minute expiry.
3. User opens Telegram, finds @AgentsSecurityBot, and sends `/link [code]`.
4. Bot confirms the link and Agents.Security settings update to "Connected" state.

**Message format for approvals:**
- Uses Telegram's InlineKeyboardMarkup for action buttons.
- Messages include: agent name, action, resource, risk score (as a text bar of colored square unicode characters), explanation, threat tags, countdown.
- Three inline buttons: DENY | ALLOW ONCE | ALWAYS ALLOW.

**Response handling:**
- Button press is acknowledged within 2 seconds.
- The original message is edited to show the outcome: "APPROVED by [username] at [time]" or "DENIED by [username] at [time]".
- If the auto-deny timer expires before user response, the message is edited to: "AUTO-DENIED (no response within [timeout])".

**Additional Telegram features:**
- `/status` command: Returns current Agents.Security status, connected agents, pending count.
- `/stats` command: Returns today's summary stats.
- `/pause` / `/resume` commands: Pauses/resumes Agents.Security monitoring.

### 14.3 Slack Integration

**App identity:** Agents.Security Firewall (verified Slack app).

**Connection flow:**
1. User clicks "Connect Slack" in Agents.Security settings.
2. OAuth 2.0 flow: user authorizes Agents.Security to post to a selected channel (or DM).
3. Agents.Security posts a confirmation message to the selected channel.

**Message format for approvals:**
- Uses Slack Block Kit: Section blocks for context, Divider blocks for separation, Actions blocks for buttons.
- Risk score rendered as a progress-bar-style string of colored block characters.
- Three buttons with distinct styles: DENY (danger), ALLOW ONCE (primary), ALWAYS ALLOW (default).

**Response handling:**
- Button interaction updates the message in-place (Slack's message update API).
- Outcome is appended as a context block: "Approved by @username at 14:23 UTC".

### 14.4 WhatsApp Integration

**Connection flow:**
1. User clicks "Connect WhatsApp" in Agents.Security settings.
2. User enters their phone number.
3. Agents.Security sends a verification code via WhatsApp Business API.
4. User enters the code in Agents.Security.

**Message format for approvals:**
- Uses WhatsApp Business API interactive messages.
- Text body with approval context (formatted with bold and line breaks where supported).
- Interactive list/button message with three options.

**Limitations:**
- WhatsApp does not support inline message editing. Outcome is sent as a follow-up reply.
- WhatsApp has a 24-hour message window constraint. Agents.Security handles this by sending template messages for approvals that arrive outside an active session.

### 14.5 Cross-Channel Consistency

Regardless of channel, the following behaviors are guaranteed:

1. **Single response:** Once a user responds on any channel, the approval is resolved. Other channel notifications are updated to reflect the outcome (where the platform supports message editing) or receive a follow-up message.

2. **Idempotency:** Tapping a button multiple times (e.g., due to network latency) does not create duplicate actions.

3. **Timeout synchronization:** The countdown timer is server-side. All channels reflect the same remaining time. When the timer expires, all channels are notified simultaneously.

4. **Audit trail:** Every approval decision records the channel used, the user identity on that channel, the timestamp, and the response latency. This data feeds into the Weekly Report.

---

*Document version 1.0 -- February 8, 2026*
*Agents.Security: AI Environment Gateway & Intelligent Shield*
*Design System: Dark Sentinel*
