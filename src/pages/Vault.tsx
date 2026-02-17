import { useState, useEffect, useMemo } from "react";
import { getVaultItems, addVaultItem, removeVaultItem, toggleVaultConnection } from "../lib/api";
import type { VaultItem } from "../lib/types";
import {
  SERVICE_CATALOG, CATEGORY_META, iconUrl,
  type CatalogService, type ServiceCategory,
} from "../lib/service-catalog";

const CTX_STYLE: Record<string, { bg: string; fg: string }> = {
  payments: { bg: "bg-ctx-payments", fg: "text-ctx-payments-fg" },
  email: { bg: "bg-ctx-email", fg: "text-ctx-email-fg" },
  messaging: { bg: "bg-ctx-messaging", fg: "text-ctx-messaging-fg" },
  files: { bg: "bg-ctx-files", fg: "text-ctx-files-fg" },
  code: { bg: "bg-ctx-code", fg: "text-ctx-code-fg" },
  crypto: { bg: "bg-ctx-crypto", fg: "text-ctx-crypto-fg" },
};

function timeAgo(ts: string | null): string {
  if (!ts) return "never";
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const AUTH_LABELS: Record<string, string> = {
  oauth: "OAuth 2.0",
  api_key: "API Key",
  token: "Token",
  webhook: "Webhook",
};

const ALL_CATEGORIES: ServiceCategory[] = [
  "email", "payments", "messaging", "files", "code", "crypto",
  "social", "productivity", "ai", "database", "commerce",
  "security", "cloud", "analytics", "media", "devops",
  "crm", "automation", "marketing", "design", "hr",
  "legal", "health", "education", "gaming", "travel",
  "maps", "iot", "finance",
];

export default function Vault() {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [view, setView] = useState<"connected" | "gallery">("connected");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<ServiceCategory | "all">("all");

  // Connect flow
  const [connecting, setConnecting] = useState<CatalogService | null>(null);
  const [connectValue, setConnectValue] = useState("");

  useEffect(() => {
    getVaultItems().then(setItems);
  }, []);

  // Already connected service IDs
  const connectedIds = useMemo(() => new Set(items.map((i) => i.service).filter(Boolean)), [items]);

  // Filter catalog
  const catalogFiltered = useMemo(() => {
    let list = SERVICE_CATALOG;
    if (catFilter !== "all") {
      list = list.filter((s) => s.category === catFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.category.includes(q)
      );
    }
    return list;
  }, [catFilter, search]);

  const handleConnect = async (svc: CatalogService) => {
    if (!connectValue.trim() && svc.authType !== "oauth") return;

    const masked = svc.authType === "oauth"
      ? `OAuth 2.0 — connected`
      : connectValue.length > 8
        ? connectValue.slice(0, 4) + "..." + connectValue.slice(-4)
        : "***";

    const ctxMap: Record<string, VaultItem["context"]> = {
      email: "email", payments: "payments", messaging: "messaging",
      files: "files", code: "code", crypto: "crypto",
      social: "messaging", productivity: "files", ai: "code",
      database: "code", commerce: "payments", security: "code",
      cloud: "code", analytics: "code", media: "files", devops: "code",
      crm: "messaging", automation: "code", marketing: "email",
      design: "files", hr: "files", legal: "files",
      health: "files", education: "files", gaming: "code",
      travel: "payments", maps: "code", iot: "code", finance: "payments",
    };

    const created = await addVaultItem({
      type: svc.authType === "oauth" ? "oauth" : "api_key",
      label: svc.name,
      service: svc.id,
      context: ctxMap[svc.category] || "code",
      maskedValue: masked,
      connected: true,
    });
    setItems([created, ...items]);
    setConnecting(null);
    setConnectValue("");
    setView("connected");
  };

  const handleRemove = async (id: string) => {
    await removeVaultItem(id);
    setItems(items.filter((v) => v.id !== id));
  };

  const handleToggle = async (id: string) => {
    await toggleVaultConnection(id);
    setItems(items.map((v) =>
      v.id === id ? { ...v, connected: !v.connected } : v
    ));
  };

  // ───── Connect modal ─────
  if (connecting) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => { setConnecting(null); setConnectValue(""); }}
            className="text-[12px] text-fg-muted hover:text-fg"
          >
            &larr; Back
          </button>
        </div>

        <div className="border border-border">
          <div className="px-5 py-4 border-b border-border flex items-center gap-4">
            <img
              src={iconUrl(connecting.slug)}
              alt=""
              className="w-8 h-8"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
            <div>
              <h2 className="text-[15px] font-medium text-fg">{connecting.name}</h2>
              <p className="text-[12px] text-fg-secondary">{connecting.description}</p>
            </div>
            <span className="flex-1" />
            <span className="text-[10px] font-mono text-fg-muted px-1.5 py-0.5 bg-surface-alt">
              {AUTH_LABELS[connecting.authType]}
            </span>
          </div>

          <div className="px-5 py-4 space-y-4">
            {connecting.authType === "oauth" ? (
              <>
                <p className="text-[13px] text-fg-secondary leading-relaxed">
                  Agents.Security will open {connecting.name}'s authorization page. You'll grant limited access —
                  Agents.Security stores the token in your OS keychain. AI agents never see the raw credential.
                </p>
                <button
                  onClick={() => handleConnect(connecting)}
                  className="text-[12px] font-medium text-white px-4 py-2 hover:opacity-90"
                  style={{ backgroundColor: `#${connecting.color}` }}
                >
                  Connect with {connecting.name}
                </button>
              </>
            ) : (
              <>
                <p className="text-[13px] text-fg-secondary leading-relaxed">
                  Paste your {AUTH_LABELS[connecting.authType]} below. It will be encrypted and stored
                  in your OS keychain. AI agents access services through Agents.Security — they never see this value.
                </p>
                <div className="flex gap-3">
                  <input
                    type="password"
                    value={connectValue}
                    onChange={(e) => setConnectValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleConnect(connecting)}
                    placeholder={`Paste your ${connecting.name} ${AUTH_LABELS[connecting.authType]}...`}
                    className="flex-1 text-[13px] text-fg font-mono px-3 py-2 bg-surface border border-border outline-none placeholder:text-fg-faint"
                    autoFocus
                  />
                  <button
                    onClick={() => handleConnect(connecting)}
                    disabled={!connectValue.trim()}
                    className="text-[12px] font-medium text-white px-4 py-2 disabled:opacity-40"
                    style={{ backgroundColor: `#${connecting.color}` }}
                  >
                    Save & connect
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="px-5 py-3 border-t border-border-light bg-surface-alt">
            <p className="text-[11px] text-fg-muted">
              Stored in OS keychain (macOS Keychain / Linux libsecret / Windows DPAPI).
              Agents.Security injects auth at the proxy layer — agents never see raw secrets.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ───── Main views ─────
  return (
    <div className="space-y-6">
      {/* Header with view toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[12px] font-medium text-fg-secondary uppercase tracking-wider mb-1">
            Vault
          </h2>
          <p className="text-[13px] text-fg-secondary">
            {view === "connected"
              ? `${items.length} connected services — you see them, agents don't`
              : `${SERVICE_CATALOG.length} services available`
            }
          </p>
        </div>
        <button
          onClick={() => setView(view === "connected" ? "gallery" : "connected")}
          className={
            view === "gallery"
              ? "text-[12px] font-medium text-accent px-3 py-1.5 border border-accent"
              : "text-[12px] font-medium text-fg-secondary px-3 py-1.5 border border-border hover:border-fg-muted"
          }
        >
          {view === "connected" ? "Connect a service" : "My connections"}
        </button>
      </div>

      {/* ═══ Connected view ═══ */}
      {view === "connected" && (
        <>
          {items.length === 0 ? (
            <div className="border border-border px-6 py-12 text-center">
              <p className="text-[14px] text-fg-muted mb-3">No services connected yet</p>
              <button
                onClick={() => setView("gallery")}
                className="text-[12px] font-medium text-accent hover:text-accent-hover"
              >
                Browse service gallery &rarr;
              </button>
            </div>
          ) : (
            <div className="border border-border divide-y divide-border-light">
              {items.map((item) => {
                const ctx = CTX_STYLE[item.context] || CTX_STYLE.code;
                const svc = SERVICE_CATALOG.find((s) => s.id === item.service);
                return (
                  <div
                    key={item.id}
                    className={`px-4 py-3 flex items-center gap-3 ${item.connected ? "" : "opacity-50"}`}
                  >
                    {/* Logo */}
                    {svc && (
                      <img
                        src={iconUrl(svc.slug)}
                        alt=""
                        className="w-4 h-4 shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                    )}

                    {/* Toggle */}
                    <button
                      onClick={() => handleToggle(item.id)}
                      className={`w-3 h-3 border shrink-0 ${item.connected ? "bg-allow border-allow" : "border-fg-faint"}`}
                      title={item.connected ? "Connected" : "Disconnected"}
                    />

                    {/* Context badge */}
                    <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 shrink-0 ${ctx.bg} ${ctx.fg}`}>
                      {item.context}
                    </span>

                    {/* Label */}
                    <span className="text-[13px] font-medium text-fg">
                      {item.label}
                    </span>

                    {/* Masked value */}
                    <span className="text-[11px] font-mono text-fg-muted">
                      {item.maskedValue}
                    </span>

                    <span className="flex-1" />

                    {/* Usage */}
                    {item.useCount > 0 && (
                      <span className="text-[10px] font-mono text-fg-faint shrink-0">
                        {item.useCount} uses
                      </span>
                    )}

                    {/* Last used */}
                    <span className="text-[10px] font-mono text-fg-faint shrink-0">
                      {timeAgo(item.lastUsed)}
                    </span>

                    {/* Status */}
                    <span className={`text-[10px] font-mono shrink-0 ${item.connected ? "text-allow" : "text-fg-faint"}`}>
                      {item.connected ? "active" : "off"}
                    </span>

                    {/* Remove */}
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="text-[11px] text-fg-faint hover:text-block shrink-0"
                    >
                      remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ═══ Gallery view ═══ */}
      {view === "gallery" && (
        <>
          {/* Search */}
          <div className="border border-border">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 500+ services... Gmail, Stripe, GitHub, Salesforce, MetaMask, Figma..."
              className="w-full text-[13px] text-fg px-4 py-2.5 bg-transparent outline-none placeholder:text-fg-faint"
              autoFocus
            />
          </div>

          {/* Category filter */}
          <div className="flex flex-wrap gap-1 border-b border-border pb-2">
            <button
              onClick={() => setCatFilter("all")}
              className={
                catFilter === "all"
                  ? "text-[11px] font-medium text-fg px-2.5 py-1 border border-fg"
                  : "text-[11px] text-fg-muted px-2.5 py-1 border border-border hover:border-fg-muted"
              }
            >
              All {SERVICE_CATALOG.length}
            </button>
            {ALL_CATEGORIES.map((cat) => {
              const count = SERVICE_CATALOG.filter((s) => s.category === cat).length;
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  onClick={() => setCatFilter(cat)}
                  className={
                    catFilter === cat
                      ? "text-[11px] font-medium px-2.5 py-1 border"
                      : "text-[11px] text-fg-muted px-2.5 py-1 border border-border hover:border-fg-muted"
                  }
                  style={catFilter === cat ? { borderColor: meta.color, color: meta.color } : undefined}
                >
                  {meta.label} {count}
                </button>
              );
            })}
          </div>

          {/* Results count */}
          <p className="text-[11px] text-fg-faint">
            {catalogFiltered.length} services
            {search && ` matching "${search}"`}
          </p>

          {/* Service grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-[1px] bg-border-light border border-border">
            {catalogFiltered.map((svc) => {
              const isConnected = connectedIds.has(svc.id);
              const meta = CATEGORY_META[svc.category];
              return (
                <button
                  key={svc.id}
                  onClick={() => {
                    if (!isConnected) {
                      setConnecting(svc);
                    }
                  }}
                  className={`bg-surface px-3 py-3 text-left group ${
                    isConnected
                      ? "opacity-60"
                      : "hover:bg-surface-hover"
                  }`}
                >
                  <div className="flex items-start gap-2.5 mb-2">
                    <img
                      src={iconUrl(svc.slug)}
                      alt=""
                      className="w-5 h-5 shrink-0 mt-0.5"
                      onError={(e) => {
                        const el = e.target as HTMLImageElement;
                        el.style.display = "none";
                      }}
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-fg truncate leading-tight">
                        {svc.name}
                      </p>
                      <p className="text-[10px] text-fg-muted truncate leading-tight mt-0.5">
                        {svc.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[9px] font-mono font-medium px-1 py-px"
                      style={{ backgroundColor: `${meta.color}18`, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-[9px] font-mono text-fg-faint">
                      {AUTH_LABELS[svc.authType]}
                    </span>
                    {isConnected && (
                      <span className="text-[9px] font-mono text-allow ml-auto">connected</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {catalogFiltered.length === 0 && (
            <div className="px-4 py-8 text-center">
              <p className="text-[13px] text-fg-muted">No services match your search.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
