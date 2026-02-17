import { useState, useEffect } from "react";
import { getSensitivity, setSensitivity, verifyAuditChain } from "../lib/api";
import type { AuditChainStatus } from "../lib/types";

const SENSITIVITY_DESC: Record<number, string> = {
  1: "Only block critical threats (private keys, seed phrases)",
  2: "Block high-severity threats, allow most actions",
  3: "Flag dangerous actions, allow moderate risks",
  4: "Good balance for trusted agents",
  5: "Recommended — catches most threats",
  6: "More alerts, fewer false negatives",
  7: "Flag most write operations and outbound actions",
  8: "Alert on anything beyond basic reads",
  9: "Alert on almost everything",
  10: "Alert on every single request",
};

export default function Settings() {
  const [sensitivity, setSensitivityState] = useState(5);
  const [auditStatus, setAuditStatus] = useState<AuditChainStatus | null>(null);
  const [notifChannel, setNotifChannel] = useState<"inapp" | "telegram" | "slack">("inapp");

  useEffect(() => {
    getSensitivity().then(setSensitivityState);
    verifyAuditChain().then(setAuditStatus);
  }, []);

  const handleSensitivity = async (val: number) => {
    setSensitivityState(val);
    await setSensitivity(val);
  };

  return (
    <div className="space-y-8 max-w-[700px]">
      {/* Sensitivity */}
      <section>
        <h2 className="text-[12px] font-medium text-fg-secondary uppercase tracking-wider mb-3">
          Detection Sensitivity
        </h2>
        <div className="border border-border p-4 space-y-3">
          <div className="flex items-center gap-4">
            <input
              type="range"
              min={1}
              max={10}
              value={sensitivity}
              onChange={(e) => handleSensitivity(Number(e.target.value))}
              className="flex-1 h-[2px] bg-border appearance-none cursor-pointer
                         [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3
                         [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-accent
                         [&::-webkit-slider-thumb]:cursor-pointer"
            />
            <span className="text-[18px] font-mono font-semibold text-fg w-8 text-right">
              {sensitivity}
            </span>
          </div>
          <p className="text-[12px] text-fg-secondary">{SENSITIVITY_DESC[sensitivity]}</p>
          <div className="flex justify-between text-[10px] text-fg-faint font-mono">
            <span>relaxed</span>
            <span>balanced</span>
            <span>paranoid</span>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section>
        <h2 className="text-[12px] font-medium text-fg-secondary uppercase tracking-wider mb-3">
          Notifications
        </h2>
        <p className="text-[12px] text-fg-muted mb-3">
          Out-of-band channels are recommended — AI agents cannot intercept them.
        </p>
        <div className="border border-border divide-y divide-border-light">
          {([
            { id: "inapp" as const, name: "In-App", desc: "Dashboard only" },
            { id: "telegram" as const, name: "Telegram", desc: "Recommended — secure, fast" },
            { id: "slack" as const, name: "Slack", desc: "Workspace notifications" },
          ]).map((ch) => (
            <button
              key={ch.id}
              onClick={() => setNotifChannel(ch.id)}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-surface-alt ${
                notifChannel === ch.id ? "bg-surface-alt" : ""
              }`}
            >
              <span className={`w-2 h-2 border ${notifChannel === ch.id ? "bg-accent border-accent" : "border-fg-faint"}`} />
              <span className="text-[13px] text-fg font-medium">{ch.name}</span>
              <span className="text-[12px] text-fg-muted">{ch.desc}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Security toggles */}
      <section>
        <h2 className="text-[12px] font-medium text-fg-secondary uppercase tracking-wider mb-3">
          Security
        </h2>
        <div className="border border-border divide-y divide-border-light">
          <Toggle label="Fail-closed mode" desc="Block all requests on error" defaultOn />
          <Toggle label="Response filtering" desc="Redact OTPs, passwords, keys from responses" defaultOn />
          <Toggle label="Tamper detection" desc="Monitor config files for unauthorized changes" defaultOn />
        </div>
      </section>

      {/* Audit */}
      <section>
        <h2 className="text-[12px] font-medium text-fg-secondary uppercase tracking-wider mb-3">
          Audit Trail
        </h2>
        <div className="border border-border p-4">
          {auditStatus ? (
            <div className="flex items-baseline gap-3">
              <span className={`w-2 h-2 shrink-0 ${auditStatus.is_valid ? "bg-allow" : "bg-block"}`} />
              <div>
                <p className={`text-[13px] font-medium ${auditStatus.is_valid ? "text-allow" : "text-block"}`}>
                  {auditStatus.is_valid ? "Chain verified" : `Chain broken at event ${auditStatus.broken_at_index}`}
                </p>
                <p className="text-[12px] text-fg-muted">
                  {auditStatus.total_events.toLocaleString()} events recorded
                </p>
              </div>
            </div>
          ) : (
            <p className="text-[12px] text-fg-muted">Loading...</p>
          )}
        </div>
      </section>

      {/* About */}
      <section className="pb-8">
        <p className="text-[12px] text-fg-faint">
          Agents.Security v0.1.0 — AI Environment Gateway & Intelligent Shield
        </p>
      </section>
    </div>
  );
}

function Toggle({ label, desc, defaultOn }: { label: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn ?? false);
  return (
    <button
      onClick={() => setOn(!on)}
      className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-surface-alt"
    >
      <span className={`w-3 h-3 border shrink-0 ${on ? "bg-accent border-accent" : "border-fg-faint"}`} />
      <div className="flex-1">
        <span className="text-[13px] text-fg">{label}</span>
        <span className="text-[12px] text-fg-muted ml-2">{desc}</span>
      </div>
    </button>
  );
}
