import { useState, useEffect, useRef, useMemo } from "react";
import { getRecentEvents, getPendingApprovals, resolveApproval, getAgents } from "../lib/api";
import type { SecurityEvent, PendingRequest, Agent, ServiceConnection } from "../lib/types";

// ── Helpers ────────────────────────────────────────

function timeStamp(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function timeAgo(ts: string): string {
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h`;
}

// ── Constants ──────────────────────────────────────

const CTX_COLORS: Record<string, { line: string; fill: string; bg: string; fg: string }> = {
  email:     { line: "#047857", fill: "#d1fae5", bg: "bg-ctx-email",     fg: "text-ctx-email-fg" },
  payments:  { line: "#1d4ed8", fill: "#dbeafe", bg: "bg-ctx-payments",  fg: "text-ctx-payments-fg" },
  messaging: { line: "#6d28d9", fill: "#ede9fe", bg: "bg-ctx-messaging", fg: "text-ctx-messaging-fg" },
  files:     { line: "#92400e", fill: "#fef3c7", bg: "bg-ctx-files",     fg: "text-ctx-files-fg" },
  code:      { line: "#475569", fill: "#f1f5f9", bg: "bg-ctx-code",      fg: "text-ctx-code-fg" },
  crypto:    { line: "#be185d", fill: "#fce7f3", bg: "bg-ctx-crypto",    fg: "text-ctx-crypto-fg" },
};

const VERDICT_ROW: Record<string, string> = {
  Allow: "bg-allow-bg/40",
  Block: "bg-block-bg/60",
  Escalate: "bg-pending-bg/40",
};

const VERDICT_LABEL: Record<string, { text: string; cls: string }> = {
  Allow: { text: "ALLOW", cls: "text-allow" },
  Block: { text: "BLOCK", cls: "text-block" },
  Escalate: { text: "PEND", cls: "text-pending" },
};

// ── SVG Topology ───────────────────────────────────

function TopologyChart({ agents, selectedService, onSelectService, selectedAgentNode, onSelectAgentNode }: {
  agents: Agent[];
  selectedService: string | null;
  onSelectService: (id: string | null) => void;
  selectedAgentNode: string | null;
  onSelectAgentNode: (id: string | null) => void;
}) {
  const AGENT_X = 60;
  const SERVICE_X = 440;
  const ROW_H = 48;
  const TOP_PAD = 24;

  const serviceMap = new Map<string, { svc: ServiceConnection; agentIds: string[] }>();
  for (const agent of agents) {
    for (const svc of agent.services) {
      if (!serviceMap.has(svc.id)) {
        serviceMap.set(svc.id, { svc, agentIds: [agent.id] });
      } else {
        serviceMap.get(svc.id)!.agentIds.push(agent.id);
      }
    }
  }
  const services = Array.from(serviceMap.values());

  const agentH = agents.length * ROW_H;
  const serviceH = services.length * ROW_H;
  const svgH = Math.max(agentH, serviceH) + TOP_PAD * 2;

  const agentYs = agents.map((_, i) => TOP_PAD + i * ROW_H + ROW_H / 2);
  const serviceYs = services.map((_, i) => TOP_PAD + i * ROW_H + ROW_H / 2);

  return (
    <svg viewBox={`0 0 560 ${svgH}`} className="w-full max-w-[560px]" style={{ height: svgH }}>
      <defs>
        <style>{`
          @keyframes flow {
            0% { offset-distance: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { offset-distance: 100%; opacity: 0; }
          }
        `}</style>
      </defs>

      {/* Connection lines */}
      {agents.map((agent, ai) =>
        agent.services.map((svc) => {
          const si = services.findIndex((s) => s.svc.id === svc.id);
          if (si === -1) return null;
          const color = CTX_COLORS[svc.context]?.line || "#d0d7de";
          const y1 = agentYs[ai];
          const y2 = serviceYs[si];
          const isActive = svc.active && svc.requestsToday > 0;
          // Dim lines not related to selection
          const dimmed = (selectedAgentNode && selectedAgentNode !== agent.id)
            || (selectedService && selectedService !== svc.id);

          return (
            <g key={`line-${agent.id}-${svc.id}`} opacity={dimmed ? 0.15 : 1}>
              <line
                x1={AGENT_X + 80} y1={y1} x2={SERVICE_X - 10} y2={y2}
                stroke={svc.active ? color : "#d0d7de"}
                strokeWidth="1"
                strokeDasharray={svc.active ? "none" : "4 4"}
              />
              {isActive && (
                <circle r="2.5" fill={color} style={{
                  offsetPath: `path("M${AGENT_X + 80},${y1} L${SERVICE_X - 10},${y2}")`,
                  animation: `flow ${2 + Math.random() * 2}s linear infinite`,
                  animationDelay: `${Math.random() * 2}s`,
                }} />
              )}
            </g>
          );
        })
      )}

      {/* Agent nodes — left */}
      {agents.map((agent, i) => {
        const y = agentYs[i];
        const isSelected = selectedAgentNode === agent.id;
        return (
          <g key={agent.id} className="cursor-pointer" onClick={() => onSelectAgentNode(isSelected ? null : agent.id)}>
            <rect
              x={AGENT_X - 55} y={y - 14} width={135} height={28}
              fill={isSelected ? "#f0fdf4" : "#ffffff"}
              stroke={isSelected ? "#1a7f37" : agent.active ? "#1a7f37" : "#d0d7de"}
              strokeWidth={isSelected ? 1.5 : 1}
            />
            <rect x={AGENT_X - 48} y={y - 3} width={6} height={6} fill={agent.active ? "#1a7f37" : "#b1bac4"} />
            <text x={AGENT_X - 36} y={y + 1} fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600" fill="#1f2328" dominantBaseline="middle">
              {agent.name}
            </text>
            <text x={AGENT_X + 78} y={y + 1} fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#8b949e" dominantBaseline="middle" textAnchor="end">
              {agent.requestsToday}
            </text>
          </g>
        );
      })}

      {/* Service nodes — right */}
      {services.map(({ svc }, i) => {
        const y = serviceYs[i];
        const ctx = CTX_COLORS[svc.context] || CTX_COLORS.files;
        const isSelected = selectedService === svc.id;
        return (
          <g key={svc.id} onClick={() => onSelectService(isSelected ? null : svc.id)} className="cursor-pointer">
            <rect
              x={SERVICE_X - 10} y={y - 14} width={125} height={28}
              fill={isSelected ? ctx.fill : "#ffffff"}
              stroke={isSelected ? ctx.line : "#d0d7de"}
              strokeWidth={isSelected ? 1.5 : 1}
            />
            <rect x={SERVICE_X - 10} y={y - 14} width={4} height={28} fill={ctx.line} />
            <text x={SERVICE_X + 2} y={y - 2} fontSize="11" fontFamily="Inter, sans-serif" fontWeight="500" fill="#1f2328">
              {svc.name}
            </text>
            <text x={SERVICE_X + 2} y={y + 9} fontSize="9" fontFamily="JetBrains Mono, monospace" fill="#8b949e">
              {svc.tools.length} tools
              {svc.blockedToday > 0 ? ` · ${svc.blockedToday} blocked` : ` · ${svc.requestsToday} req`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Main Component ─────────────────────────────────

interface Props {
  showAllAgents: boolean;
  selectedAgent: string;
}

export default function Monitor({ showAllAgents, selectedAgent }: Props) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [pending, setPending] = useState<PendingRequest[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedAgentNode, setSelectedAgentNode] = useState<string | null>(null);
  const [verdictFilter, setVerdictFilter] = useState<string>("all");
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getAgents().then(setAgents);
    getRecentEvents().then(setEvents);
    getPendingApprovals().then(setPending);
    const interval = setInterval(() => {
      if (!paused) getRecentEvents().then(setEvents);
      getPendingApprovals().then(setPending);
    }, 2000);
    return () => clearInterval(interval);
  }, [paused]);

  // Visible agents based on header dropdown
  const visibleAgents = showAllAgents
    ? agents
    : agents.filter((a) => a.id === selectedAgent);

  // Build tool→service map for filtering events by selected service
  const toolServiceMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const agent of agents) {
      for (const svc of agent.services) {
        for (const tool of svc.tools) {
          map.set(tool, svc.id);
        }
      }
    }
    return map;
  }, [agents]);

  // Filter events: agent dropdown → agent node click → service click → verdict
  const filtered = useMemo(() => {
    let list = events;
    // Header dropdown filter
    if (!showAllAgents) {
      list = list.filter((e) => e.agent_id === selectedAgent);
    }
    // Topology agent node click
    if (selectedAgentNode) {
      list = list.filter((e) => e.agent_id === selectedAgentNode);
    }
    // Topology service click
    if (selectedService) {
      list = list.filter((e) => e.tool_name && toolServiceMap.get(e.tool_name) === selectedService);
    }
    // Verdict filter
    if (verdictFilter !== "all") {
      list = list.filter((e) => e.verdict === verdictFilter);
    }
    return list;
  }, [events, showAllAgents, selectedAgent, selectedAgentNode, selectedService, verdictFilter, toolServiceMap]);

  // Selected service details
  const selectedSvc = selectedService
    ? visibleAgents.flatMap((a) => a.services).find((s) => s.id === selectedService)
    : null;

  const handleResolve = async (id: string, approved: boolean, remember: boolean) => {
    await resolveApproval(id, approved, remember);
    setPending((p) => p.filter((r) => r.id !== id));
  };

  const clearFilters = () => {
    setSelectedService(null);
    setSelectedAgentNode(null);
    setVerdictFilter("all");
  };

  const hasActiveFilter = !!selectedService || !!selectedAgentNode || verdictFilter !== "all";

  return (
    <div className="space-y-4">
      {/* ═══ Pending approvals ═══ */}
      {pending.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-[11px] font-medium text-fg-secondary uppercase tracking-wider">
            Waiting for you
          </h2>
          {pending.map((req) => (
            <div key={req.id} className="border border-pending/30 bg-pending-bg/30">
              <div className="px-4 py-3 space-y-1.5">
                {req.user_prompt && (
                  <p className="text-[12px] text-fg-secondary italic">&ldquo;{req.user_prompt}&rdquo;</p>
                )}
                <div className="flex items-baseline gap-2">
                  <span className="text-[11px] font-mono text-fg-muted">{req.agent_id}</span>
                  <span className="text-fg-faint">&rarr;</span>
                  <span className="text-[12px] font-mono font-medium text-fg">{req.tool_name}</span>
                  {req.resource && <span className="text-[11px] text-fg-secondary">{req.resource}</span>}
                </div>
                <p className="text-[11px] text-fg-secondary">{req.reasoning}</p>
              </div>
              <div className="flex border-t border-pending/20">
                <button onClick={() => handleResolve(req.id, false, false)} className="flex-1 px-4 py-1.5 text-[11px] font-medium text-block hover:bg-block-bg/50 border-r border-pending/20">Deny</button>
                <button onClick={() => handleResolve(req.id, true, false)} className="flex-1 px-4 py-1.5 text-[11px] font-medium text-allow hover:bg-allow-bg/50 border-r border-pending/20">Allow Once</button>
                <button onClick={() => handleResolve(req.id, true, true)} className="flex-1 px-4 py-1.5 text-[11px] font-medium text-accent hover:bg-blue-50">Always Allow</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ Topology ═══ */}
      <div className="border border-border bg-surface-alt p-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[11px] font-medium text-fg-secondary uppercase tracking-wider">Topology</h2>
          <div className="flex items-center gap-3">
            {/* Agent summary chips */}
            {visibleAgents.map((agent) => (
              <span key={agent.id} className="flex items-center gap-1.5 text-[10px] font-mono text-fg-muted">
                <span className={`w-1.5 h-1.5 ${agent.active ? "bg-allow" : "bg-fg-faint"}`} />
                {agent.name}
                <span className="text-fg-faint">{agent.requestsToday} req</span>
                {agent.blockedToday > 0 && <span className="text-block">{agent.blockedToday} blk</span>}
              </span>
            ))}
          </div>
        </div>
        <TopologyChart
          agents={visibleAgents}
          selectedService={selectedService}
          onSelectService={(id) => { setSelectedService(id); setSelectedAgentNode(null); }}
          selectedAgentNode={selectedAgentNode}
          onSelectAgentNode={(id) => { setSelectedAgentNode(id); setSelectedService(null); }}
        />
      </div>

      {/* Selected service detail strip */}
      {selectedSvc && (
        <div className="border border-border animate-fade-in">
          <div className="px-4 py-2 bg-surface-alt flex items-center gap-3">
            <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 ${CTX_COLORS[selectedSvc.context]?.bg || "bg-surface-alt"} ${CTX_COLORS[selectedSvc.context]?.fg || "text-fg-secondary"}`}>
              {selectedSvc.context}
            </span>
            <span className="text-[13px] font-medium text-fg">{selectedSvc.name}</span>
            <span className="text-[10px] font-mono text-fg-muted">{selectedSvc.tools.join(", ")}</span>
            <span className="flex-1" />
            <span className="text-[11px] font-mono text-fg-secondary">{selectedSvc.requestsToday} req</span>
            {selectedSvc.blockedToday > 0 && (
              <span className="text-[11px] font-mono text-block">{selectedSvc.blockedToday} blocked</span>
            )}
          </div>
        </div>
      )}

      {/* ═══ Process Monitor ═══ */}
      <div>
        {/* Table header bar */}
        <div className="flex items-center justify-between border border-border border-b-0 bg-surface-alt px-3 py-1.5">
          <div className="flex items-center gap-3">
            <h2 className="text-[11px] font-medium text-fg-secondary uppercase tracking-wider">Event Log</h2>
            {/* Verdict filter chips */}
            {(["all", "Allow", "Block", "Escalate"] as const).map((v) => {
              const cls = v === "all" ? "text-fg-muted" : VERDICT_LABEL[v]?.cls || "text-fg-muted";
              const label = v === "all" ? "All" : VERDICT_LABEL[v]?.text || v;
              return (
                <button
                  key={v}
                  onClick={() => setVerdictFilter(v)}
                  className={`text-[10px] font-mono px-1.5 py-0.5 border ${
                    verdictFilter === v
                      ? `${cls} border-current`
                      : "text-fg-faint border-transparent hover:border-border"
                  }`}
                >
                  {label}
                </button>
              );
            })}
            {hasActiveFilter && (
              <button onClick={clearFilters} className="text-[10px] font-mono text-fg-faint hover:text-fg-muted">
                clear filters
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-fg-faint">{filtered.length} events</span>
            <button
              onClick={() => setPaused(!paused)}
              className={`text-[10px] font-mono px-2 py-0.5 border ${
                paused ? "border-pending text-pending bg-pending-bg" : "border-border text-fg-muted hover:text-fg-secondary"
              }`}
            >
              {paused ? "PAUSED" : "LIVE"}
            </button>
          </div>
        </div>

        {/* Column headers */}
        <div className="grid grid-cols-[70px_100px_140px_1fr_60px_40px] border border-border border-b-0 bg-surface-alt px-3 py-1">
          <span className="text-[10px] font-mono text-fg-muted uppercase">Time</span>
          <span className="text-[10px] font-mono text-fg-muted uppercase">Agent</span>
          <span className="text-[10px] font-mono text-fg-muted uppercase">Tool</span>
          <span className="text-[10px] font-mono text-fg-muted uppercase">Resource</span>
          <span className="text-[10px] font-mono text-fg-muted uppercase text-right">Verdict</span>
          <span className="text-[10px] font-mono text-fg-muted uppercase text-right">Risk</span>
        </div>

        {/* Event rows */}
        <div ref={tableRef} className="border border-border max-h-[calc(100vh-520px)] overflow-y-auto">
          {filtered.map((evt, i) => {
            const expanded = expandedId === evt.id;
            const verdict = VERDICT_LABEL[evt.verdict] || VERDICT_LABEL.Allow;
            const isNew = i < 2;

            return (
              <div key={evt.id}>
                <button
                  onClick={() => setExpandedId(expanded ? null : evt.id)}
                  className={`w-full text-left grid grid-cols-[70px_100px_140px_1fr_60px_40px] px-3 py-1.5
                    border-b border-border-light hover:bg-surface-hover
                    ${VERDICT_ROW[evt.verdict] || ""}
                    ${isNew && evt.verdict === "Block" ? "animate-flash-red" : ""}
                  `}
                >
                  <span className="text-[11px] font-mono text-fg-muted truncate">{timeStamp(evt.timestamp)}</span>
                  <span className="text-[11px] font-mono text-fg-secondary truncate">{evt.agent_id}</span>
                  <span className="text-[11px] font-mono text-fg font-medium truncate">{evt.tool_name}</span>
                  <span className="text-[11px] font-mono text-fg-secondary truncate">{evt.resource}</span>
                  <span className={`text-[10px] font-mono font-semibold text-right ${verdict.cls}`}>{verdict.text}</span>
                  <span className="text-[10px] font-mono text-fg-faint text-right">{evt.risk_score}</span>
                </button>

                {/* Expanded detail panel */}
                {expanded && (
                  <div className="bg-surface-alt border-b border-border px-3 py-3 animate-fade-in">
                    <div className="grid grid-cols-[70px_1fr] gap-y-2">
                      {/* User prompt */}
                      {evt.user_prompt && (
                        <>
                          <span className="text-[10px] font-mono text-fg-faint uppercase">Prompt</span>
                          <p className="text-[12px] text-fg italic">&ldquo;{evt.user_prompt}&rdquo;</p>
                        </>
                      )}

                      {/* Agent */}
                      <span className="text-[10px] font-mono text-fg-faint uppercase">Agent</span>
                      <span className="text-[11px] font-mono text-fg-secondary">{evt.agent_id}</span>

                      {/* Tool + Resource */}
                      <span className="text-[10px] font-mono text-fg-faint uppercase">Call</span>
                      <span className="text-[11px] font-mono text-fg">
                        {evt.tool_name}
                        {evt.resource && <span className="text-fg-muted"> &rarr; {evt.resource}</span>}
                      </span>

                      {/* Verdict + Risk */}
                      <span className="text-[10px] font-mono text-fg-faint uppercase">Verdict</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] font-mono font-semibold ${verdict.cls}`}>{evt.verdict}</span>
                        <span className="text-[10px] font-mono text-fg-faint">risk {evt.risk_score}/100</span>
                        <span className="text-[10px] font-mono text-fg-faint">{evt.risk_level}</span>
                      </div>

                      {/* Reasoning */}
                      <span className="text-[10px] font-mono text-fg-faint uppercase">Why</span>
                      <p className="text-[12px] text-fg-secondary leading-relaxed">{evt.reasoning}</p>

                      {/* Threats */}
                      {evt.threats.length > 0 && (
                        <>
                          <span className="text-[10px] font-mono text-fg-faint uppercase">Threats</span>
                          <div className="space-y-1">
                            {evt.threats.map((t, j) => (
                              <div key={j} className="flex items-baseline gap-2">
                                <span className="text-[10px] font-mono text-block bg-block-bg px-1 shrink-0">{t.severity}</span>
                                <span className="text-[11px] text-fg font-medium">{t.label}</span>
                                <span className="text-[10px] text-fg-muted">&mdash; {t.explanation}</span>
                              </div>
                            ))}
                          </div>
                        </>
                      )}

                      {/* Timestamp full */}
                      <span className="text-[10px] font-mono text-fg-faint uppercase">Time</span>
                      <span className="text-[11px] font-mono text-fg-muted">
                        {new Date(evt.timestamp).toLocaleString()} ({timeAgo(evt.timestamp)} ago)
                      </span>

                      {/* Event type + ID */}
                      <span className="text-[10px] font-mono text-fg-faint uppercase">Event</span>
                      <span className="text-[10px] font-mono text-fg-faint">
                        {evt.event_type} &middot; {evt.id}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="px-3 py-8 text-center text-[12px] text-fg-muted">
              {hasActiveFilter
                ? "No events match current filters."
                : "No events yet. Agent activity will appear here in real time."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
