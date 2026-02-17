/** Core types matching the Rust backend */

export type RiskLevel = "Safe" | "Moderate" | "High" | "Critical";
export type Verdict = "Allow" | "Block" | "Escalate";
export type EventType = "ToolCall" | "ToolResponse" | "Escalation" | "UserDecision" | "PolicyUpdate";

export interface SecurityEvent {
  id: string;
  timestamp: string;
  event_type: EventType;
  agent_id: string;
  tool_name: string | null;
  resource: string | null;
  risk_score: number;
  risk_level: RiskLevel;
  verdict: Verdict;
  threats: ThreatSignal[];
  reasoning: string;
  /** The user prompt/request that triggered this agent action */
  user_prompt?: string;
}

export interface ThreatSignal {
  label: string;
  category: string;
  severity: number;
  location: string;
  explanation: string;
}

export interface DailyStats {
  allowed: number;
  blocked: number;
  escalated: number;
  total: number;
}

export interface PendingRequest {
  id: string;
  tool_name: string;
  arguments: unknown;
  resource: string | null;
  agent_id: string | null;
  risk_score: number;
  threats: string[];
  reasoning: string;
  created_at: string;
  timeout_at: string;
  status: string;
  user_prompt?: string;
}

export interface LearnedRule {
  id: string;
  tool_pattern: string;
  resource_pattern: string | null;
  verdict: Verdict;
  created_at: string;
  created_from: string;
  hit_count: number;
}

export interface AuditChainStatus {
  total_events: number;
  is_valid: boolean;
  broken_at_index: number | null;
}

// === Agent & Topology Types ===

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

// === Vault Types ===

export type VaultItemType = "api_key" | "oauth" | "file" | "crypto_wallet";

export interface VaultItem {
  id: string;
  type: VaultItemType;
  label: string;
  service?: string;
  context: "email" | "payments" | "messaging" | "files" | "code" | "crypto";
  /** Masked display value (e.g. "sk-...7f3a") */
  maskedValue: string;
  connected: boolean;
  lastUsed: string | null;
  useCount: number;
}

// === Service Management Types ===

export type EventTypeExtended = EventType | "ServiceConnected";

export type ConnectionType =
  | { type: "BuiltIn" }
  | { type: "Wrapped"; command: string; args: string[]; sandboxed: boolean };

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: unknown;
}

export interface Service {
  id: string;
  display_name: string;
  connection: ConnectionType;
  tools: ToolDefinition[];
  active: boolean;
  icon: string;
}

export type AuthType =
  | "Bearer"
  | "ApiKey"
  | "None"
  | { OAuth2: { token_url: string; scopes: string[] } };

export interface ServiceCredential {
  service_id: string;
  display_name: string;
  auth_type: AuthType;
  active: boolean;
  use_count: number;
}

export interface LayerStatus {
  enabled: boolean;
  active: boolean;
  details: string;
}

export interface EnforcementStatus {
  credential_gatekeeper: LayerStatus;
  network_blocking: LayerStatus;
  process_sandbox: LayerStatus;
}
