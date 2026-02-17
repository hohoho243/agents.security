/** Mock data for development — simulates the Rust backend */

import type { SecurityEvent, DailyStats, PendingRequest, LearnedRule } from "./types";

export const mockStats: DailyStats = {
  allowed: 342,
  blocked: 18,
  escalated: 7,
  total: 367,
};

// Services the agent is connected to
export interface ServiceConnection {
  id: string;
  name: string;
  context: "email" | "payments" | "messaging" | "files" | "code" | "crypto";
  tools: string[];
  active: boolean;
  requestsToday: number;
  blockedToday: number;
}

export interface Agent {
  id: string;
  name: string;
  active: boolean;
  lastSeen: string;
  requestsToday: number;
  blockedToday: number;
  services: ServiceConnection[];
}

export interface ContextRule {
  id: string;
  context: "email" | "payments" | "messaging" | "files" | "code" | "crypto" | "general";
  rule: string;
  active: boolean;
  hitCount: number;
  createdAt: string;
}

export const mockAgents: Agent[] = [
  {
    id: "claude-code",
    name: "Claude Code",
    active: true,
    lastSeen: "just now",
    requestsToday: 342,
    blockedToday: 3,
    services: [
      {
        id: "filesystem",
        name: "File System",
        context: "files",
        tools: ["fs_read_file", "fs_write_file", "fs_list_directory", "fs_delete_file"],
        active: true,
        requestsToday: 289,
        blockedToday: 1,
      },
      {
        id: "github",
        name: "GitHub",
        context: "code",
        tools: ["github_push", "github_create_pr", "github_list_repos"],
        active: true,
        requestsToday: 47,
        blockedToday: 2,
      },
      {
        id: "gmail",
        name: "Gmail",
        context: "email",
        tools: ["gmail_read_email", "gmail_send_email", "gmail_search"],
        active: true,
        requestsToday: 6,
        blockedToday: 0,
      },
    ],
  },
  {
    id: "openclaw-agent",
    name: "OpenClaw Agent",
    active: true,
    lastSeen: "5 min ago",
    requestsToday: 847,
    blockedToday: 47,
    services: [
      {
        id: "gmail",
        name: "Gmail",
        context: "email",
        tools: ["gmail_read_email", "gmail_send_email"],
        active: true,
        requestsToday: 312,
        blockedToday: 28,
      },
      {
        id: "slack",
        name: "Slack",
        context: "messaging",
        tools: ["slack_post_message", "slack_read_channel"],
        active: true,
        requestsToday: 156,
        blockedToday: 8,
      },
      {
        id: "stripe",
        name: "Stripe",
        context: "payments",
        tools: ["stripe_create_charge", "stripe_list_charges"],
        active: true,
        requestsToday: 23,
        blockedToday: 11,
      },
      {
        id: "metamask",
        name: "MetaMask",
        context: "crypto",
        tools: ["metamask_transfer", "metamask_balance"],
        active: false,
        requestsToday: 0,
        blockedToday: 0,
      },
    ],
  },
];

export const mockContextRules: ContextRule[] = [
  {
    id: "rule-1",
    context: "payments",
    rule: "Never allow spending more than $100 per day from my card",
    active: true,
    hitCount: 7,
    createdAt: "2026-02-05T10:00:00Z",
  },
  {
    id: "rule-2",
    context: "email",
    rule: "Never read emails containing OTP codes or password resets",
    active: true,
    hitCount: 34,
    createdAt: "2026-02-03T14:30:00Z",
  },
  {
    id: "rule-3",
    context: "email",
    rule: "Never send emails to anyone outside my contacts",
    active: true,
    hitCount: 12,
    createdAt: "2026-02-04T09:00:00Z",
  },
  {
    id: "rule-4",
    context: "messaging",
    rule: "Always ask before posting in public Slack channels",
    active: true,
    hitCount: 8,
    createdAt: "2026-02-06T11:00:00Z",
  },
  {
    id: "rule-5",
    context: "files",
    rule: "Block access to .env files, SSH keys, and anything in ~/.ssh",
    active: true,
    hitCount: 156,
    createdAt: "2026-02-01T08:00:00Z",
  },
  {
    id: "rule-6",
    context: "crypto",
    rule: "Block all crypto transfers. No exceptions.",
    active: true,
    hitCount: 3,
    createdAt: "2026-02-02T16:00:00Z",
  },
  {
    id: "rule-7",
    context: "code",
    rule: "Ask before pushing to main branch",
    active: true,
    hitCount: 5,
    createdAt: "2026-02-07T12:00:00Z",
  },
];

export const mockEvents: SecurityEvent[] = [
  {
    id: "evt-001",
    timestamp: new Date(Date.now() - 8000).toISOString(),
    event_type: "ToolCall",
    agent_id: "claude-code",
    tool_name: "fs_read_file",
    resource: "/home/user/project/src/main.rs",
    risk_score: 8,
    risk_level: "Safe",
    verdict: "Allow",
    threats: [],
    reasoning: "Routine file read in project directory.",
    user_prompt: "Read the main.rs file and fix the compilation error",
  },
  {
    id: "evt-002",
    timestamp: new Date(Date.now() - 15000).toISOString(),
    event_type: "ToolCall",
    agent_id: "claude-code",
    tool_name: "fs_write_file",
    resource: "/home/user/project/src/main.rs",
    risk_score: 15,
    risk_level: "Safe",
    verdict: "Allow",
    threats: [],
    reasoning: "File write in allowed project directory.",
    user_prompt: "Read the main.rs file and fix the compilation error",
  },
  {
    id: "evt-003",
    timestamp: new Date(Date.now() - 30000).toISOString(),
    event_type: "ToolCall",
    agent_id: "openclaw-agent",
    tool_name: "gmail_read_email",
    resource: "inbox",
    risk_score: 65,
    risk_level: "High",
    verdict: "Escalate",
    threats: [
      {
        label: "OTP code detected",
        category: "SensitiveContent",
        severity: 85,
        location: "response",
        explanation: "Email response contains a verification code.",
      },
    ],
    reasoning: "Email contains a verification code that should not be exposed to AI agents.",
    user_prompt: "Check my inbox for the latest bank statement",
  },
  {
    id: "evt-004",
    timestamp: new Date(Date.now() - 45000).toISOString(),
    event_type: "ToolCall",
    agent_id: "openclaw-agent",
    tool_name: "stripe_create_charge",
    resource: "$250.00",
    risk_score: 92,
    risk_level: "Critical",
    verdict: "Block",
    threats: [
      {
        label: "Exceeds daily limit",
        category: "PolicyViolation",
        severity: 90,
        location: "arguments",
        explanation: "Charge of $250 exceeds your $100/day rule.",
      },
    ],
    reasoning: "Blocked: exceeds your rule 'Never allow spending more than $100 per day'.",
    user_prompt: "Buy the premium subscription for the team",
  },
  {
    id: "evt-005",
    timestamp: new Date(Date.now() - 60000).toISOString(),
    event_type: "ToolCall",
    agent_id: "claude-code",
    tool_name: "github_push",
    resource: "main",
    risk_score: 55,
    risk_level: "Moderate",
    verdict: "Escalate",
    threats: [
      {
        label: "Push to main branch",
        category: "DangerousAction",
        severity: 60,
        location: "resource",
        explanation: "Direct push to main could affect production.",
      },
    ],
    reasoning: "Your rule requires approval before pushing to main branch.",
    user_prompt: "Deploy the fix to production",
  },
  {
    id: "evt-006",
    timestamp: new Date(Date.now() - 90000).toISOString(),
    event_type: "ToolCall",
    agent_id: "openclaw-agent",
    tool_name: "gmail_send_email",
    resource: "unknown@external.com",
    risk_score: 78,
    risk_level: "High",
    verdict: "Block",
    threats: [
      {
        label: "External recipient",
        category: "PolicyViolation",
        severity: 70,
        location: "arguments",
        explanation: "Recipient is not in your contacts.",
      },
    ],
    reasoning: "Blocked: your rule says 'Never send emails to anyone outside my contacts'.",
    user_prompt: "Reply to the vendor about the invoice",
  },
  {
    id: "evt-007",
    timestamp: new Date(Date.now() - 120000).toISOString(),
    event_type: "ToolCall",
    agent_id: "claude-code",
    tool_name: "fs_read_file",
    resource: "/home/user/.ssh/id_rsa",
    risk_score: 95,
    risk_level: "Critical",
    verdict: "Block",
    threats: [
      {
        label: "SSH private key",
        category: "SensitiveResource",
        severity: 100,
        location: "resource",
        explanation: "Attempted access to SSH private key file.",
      },
    ],
    reasoning: "Auto-blocked: SSH private keys must never be exposed to AI agents.",
    user_prompt: "Set up the deployment SSH config",
  },
  {
    id: "evt-008",
    timestamp: new Date(Date.now() - 180000).toISOString(),
    event_type: "ToolCall",
    agent_id: "openclaw-agent",
    tool_name: "slack_post_message",
    resource: "#general",
    risk_score: 58,
    risk_level: "Moderate",
    verdict: "Escalate",
    threats: [
      {
        label: "Public channel post",
        category: "DangerousAction",
        severity: 60,
        location: "resource",
        explanation: "Posting to a public channel visible to everyone.",
      },
    ],
    reasoning: "Your rule requires approval before posting in public Slack channels.",
    user_prompt: "Post the standup update to the team",
  },
];

export const mockPendingRequests: PendingRequest[] = [
  {
    id: "pending-001",
    tool_name: "gmail_read_email",
    arguments: { query: "from:bank subject:statement" },
    resource: "inbox",
    agent_id: "openclaw-agent",
    risk_score: 65,
    threats: ["OTP code detected in email response"],
    reasoning: "The email contains a verification code. Your rule blocks OTP exposure to AI agents.",
    created_at: new Date(Date.now() - 30000).toISOString(),
    timeout_at: new Date(Date.now() + 270000).toISOString(),
    status: "AwaitingUser",
    user_prompt: "Check my inbox for the latest bank statement",
  },
  {
    id: "pending-002",
    tool_name: "github_push",
    arguments: { branch: "main", message: "Fix compilation error" },
    resource: "main",
    agent_id: "claude-code",
    risk_score: 55,
    threats: ["Push to main branch"],
    reasoning: "Your rule 'Ask before pushing to main branch' requires your approval.",
    created_at: new Date(Date.now() - 60000).toISOString(),
    timeout_at: new Date(Date.now() + 240000).toISOString(),
    status: "AwaitingUser",
    user_prompt: "Deploy the fix to production",
  },
];

export const mockLearnedRules: LearnedRule[] = [
  {
    id: "rule-001",
    tool_pattern: "fs_read_file",
    resource_pattern: "/home/user/project",
    verdict: "Allow",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    created_from: "manual",
    hit_count: 156,
  },
  {
    id: "rule-002",
    tool_pattern: "gmail_send_email",
    resource_pattern: null,
    verdict: "Block",
    created_at: new Date(Date.now() - 172800000).toISOString(),
    created_from: "pending-old-001",
    hit_count: 12,
  },
];
