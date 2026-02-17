import { useState, useEffect } from "react";
import { getContextRules, addContextRule, updateContextRule, removeContextRule } from "../lib/api";
import type { ContextRule } from "../lib/types";

const CONTEXTS = [
  { id: "all", label: "All" },
  { id: "payments", label: "Payments" },
  { id: "email", label: "Email" },
  { id: "messaging", label: "Messaging" },
  { id: "files", label: "Files" },
  { id: "code", label: "Code" },
  { id: "crypto", label: "Crypto" },
] as const;

const CTX_STYLE: Record<string, { bg: string; fg: string }> = {
  payments: { bg: "bg-ctx-payments", fg: "text-ctx-payments-fg" },
  email: { bg: "bg-ctx-email", fg: "text-ctx-email-fg" },
  messaging: { bg: "bg-ctx-messaging", fg: "text-ctx-messaging-fg" },
  files: { bg: "bg-ctx-files", fg: "text-ctx-files-fg" },
  code: { bg: "bg-ctx-code", fg: "text-ctx-code-fg" },
  crypto: { bg: "bg-ctx-crypto", fg: "text-ctx-crypto-fg" },
  general: { bg: "bg-surface-alt", fg: "text-fg-secondary" },
};

export default function Rules() {
  const [rules, setRules] = useState<ContextRule[]>([]);
  const [filter, setFilter] = useState("all");
  const [newRule, setNewRule] = useState("");
  const [newContext, setNewContext] = useState<string>("general");

  useEffect(() => {
    getContextRules().then(setRules);
  }, []);

  const filtered = filter === "all" ? rules : rules.filter((r) => r.context === filter);

  const handleAdd = async () => {
    if (!newRule.trim()) return;
    const created = await addContextRule({
      context: newContext as ContextRule["context"],
      rule: newRule.trim(),
      active: true,
    });
    setRules([created, ...rules]);
    setNewRule("");
  };

  const handleToggle = async (id: string) => {
    const rule = rules.find((r) => r.id === id);
    if (!rule) return;
    await updateContextRule(id, { active: !rule.active });
    setRules(rules.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  };

  const handleRemove = async (id: string) => {
    await removeContextRule(id);
    setRules(rules.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-[12px] font-medium text-fg-secondary uppercase tracking-wider mb-1">
          Rules
        </h2>
        <p className="text-[13px] text-fg-secondary leading-relaxed">
          Tell Agents.Security what to protect in plain language. These rules override automatic detection.
        </p>
      </div>

      {/* Add new rule — prominent text input */}
      <div className="border border-border">
        <div className="flex items-center border-b border-border-light">
          {/* Context selector */}
          <select
            value={newContext}
            onChange={(e) => setNewContext(e.target.value)}
            className="text-[12px] font-mono text-fg-secondary bg-surface-alt px-3 py-2.5 border-r border-border-light outline-none"
          >
            {CONTEXTS.filter((c) => c.id !== "all").map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
            <option value="general">General</option>
          </select>

          {/* Text input */}
          <input
            type="text"
            value={newRule}
            onChange={(e) => setNewRule(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Type a rule... e.g. 'Never allow spending more than $100 a day from my card'"
            className="flex-1 text-[13px] text-fg px-3 py-2.5 bg-transparent outline-none placeholder:text-fg-faint"
          />

          {/* Add button */}
          <button
            onClick={handleAdd}
            disabled={!newRule.trim()}
            className="text-[12px] font-medium text-accent hover:text-accent-hover px-4 py-2.5 disabled:text-fg-faint border-l border-border-light"
          >
            Add
          </button>
        </div>
      </div>

      {/* Context filter tabs */}
      <div className="flex gap-1 border-b border-border">
        {CONTEXTS.map((ctx) => {
          const count = ctx.id === "all" ? rules.length : rules.filter((r) => r.context === ctx.id).length;
          return (
            <button
              key={ctx.id}
              onClick={() => setFilter(ctx.id)}
              className={
                filter === ctx.id
                  ? "text-[12px] font-medium text-fg px-3 py-2 border-b border-fg -mb-[1px]"
                  : "text-[12px] text-fg-muted px-3 py-2 hover:text-fg-secondary -mb-[1px] border-b border-transparent"
              }
            >
              {ctx.label}
              {count > 0 && <span className="ml-1 text-fg-faint">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Rules list */}
      <div className="border border-border divide-y divide-border-light">
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-[13px] text-fg-muted text-center">
            No rules in this context. Add one above.
          </p>
        ) : (
          filtered.map((rule) => {
            const style = CTX_STYLE[rule.context] || CTX_STYLE.general;
            return (
              <div
                key={rule.id}
                className={`flex items-center gap-3 px-4 py-3 ${rule.active ? "" : "opacity-50"}`}
              >
                {/* Toggle */}
                <button
                  onClick={() => handleToggle(rule.id)}
                  className={`w-3 h-3 border shrink-0 ${rule.active ? "bg-allow border-allow" : "border-fg-faint"}`}
                  title={rule.active ? "Active" : "Disabled"}
                />

                {/* Context badge */}
                <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 shrink-0 ${style.bg} ${style.fg}`}>
                  {rule.context}
                </span>

                {/* Rule text */}
                <span className="text-[13px] text-fg flex-1 leading-snug">
                  {rule.rule}
                </span>

                {/* Hit count */}
                {rule.hitCount > 0 && (
                  <span className="text-[10px] font-mono text-fg-faint shrink-0">
                    {rule.hitCount} hits
                  </span>
                )}

                {/* Remove */}
                <button
                  onClick={() => handleRemove(rule.id)}
                  className="text-[11px] text-fg-faint hover:text-block shrink-0"
                >
                  remove
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
