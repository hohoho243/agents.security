import { useState, useEffect } from "react";

import Monitor from "./pages/Monitor";
import Rules from "./pages/Rules";
import Vault from "./pages/Vault";
import Settings from "./pages/Settings";
import { getAgents, getStats } from "./lib/api";
import type { Agent, DailyStats } from "./lib/types";

type Page = "monitor" | "rules" | "vault" | "settings";

const NAV: { id: Page; label: string }[] = [
  { id: "monitor", label: "Monitor" },
  { id: "rules", label: "Rules" },
  { id: "vault", label: "Vault" },
  { id: "settings", label: "Settings" },
];

export default function App() {
  const [page, setPage] = useState<Page>("monitor");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>("all");
  const [stats, setStats] = useState<DailyStats>({ allowed: 0, blocked: 0, escalated: 0, total: 0 });

  useEffect(() => {
    getAgents().then(setAgents);
    getStats().then(setStats);
    const interval = setInterval(() => {
      getStats().then(setStats);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const showAllAgents = selectedAgent === "all";

  return (
    <div className="min-h-screen bg-surface">
      {/* Top bar — minimal, typography-focused */}
      <header className="border-b border-border">
        <div className="max-w-[1200px] mx-auto px-6 h-12 flex items-center gap-8">
          {/* Logo — just text */}
          <div className="flex items-center gap-2 mr-4">
            <span className="text-[15px] font-semibold tracking-tight text-fg">
              Agents.Security
            </span>
            <span className="w-1.5 h-1.5 bg-allow animate-pulse" />
          </div>

          {/* Nav — plain text links */}
          <nav className="flex items-center gap-6">
            {NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={
                  page === item.id
                    ? "text-[13px] font-medium text-fg border-b border-fg pb-[13px] -mb-[1px]"
                    : "text-[13px] text-fg-secondary hover:text-fg pb-[13px] -mb-[1px] border-b border-transparent"
                }
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex-1" />

          {/* Compact stats */}
          <div className="flex items-center gap-4 text-[12px] font-mono">
            <span className="text-allow">{stats.allowed} allowed</span>
            <span className="text-block">{stats.blocked} blocked</span>
            <span className="text-pending">{stats.escalated} pending</span>
          </div>

          {/* Agent dropdown */}
          <select
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="text-[12px] font-mono text-fg bg-surface border border-border px-2 py-1 outline-none hover:border-fg-muted"
          >
            <option value="all">All Agents</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Content — no sidebar, full width, generous whitespace */}
      <main className="max-w-[1200px] mx-auto px-6 py-6">
        {page === "monitor" && <Monitor showAllAgents={showAllAgents} selectedAgent={selectedAgent} />}
        {page === "rules" && <Rules />}
        {page === "vault" && <Vault />}
        {page === "settings" && <Settings />}
      </main>
    </div>
  );
}
