"use client";

import { useMemo, useState } from "react";
import type { InstallConfig } from "@/lib/api";

const CLIENTS = [
  { id: "claude-desktop", label: "Claude" },
  { id: "cursor", label: "Cursor" },
  { id: "vscode", label: "VS Code" },
  { id: "chatgpt", label: "ChatGPT" },
] as const;

const HINTS_HOSTED: Record<string, string> = {
  Claude: "Réglages › Connecteurs › Ajouter un connecteur personnalisé, puis collez l’adresse.",
  Cursor: "Collez l’URL HTTP dans .cursor/mcp.json (transport url).",
  "VS Code": "Ajoutez l’URL comme serveur MCP distant dans VS Code.",
  ChatGPT: "Ajoutez l’adresse comme connecteur dans les réglages de ChatGPT.",
};

const HINTS_LOCAL: Record<string, string> = {
  Claude: "Copiez le JSON dans claude_desktop_config.json. SunuMCP n’héberge pas ce serveur.",
  Cursor: "Copiez le JSON dans .cursor/mcp.json. Le process tourne chez vous (stdio).",
  "VS Code": "Copiez le JSON dans la config MCP de VS Code. Rien n’est exécuté sur le hub.",
  ChatGPT: "ChatGPT attend une URL HTTP. Ce serveur n’est pas hébergé par SunuMCP en V1.",
};

function firstServer(config: InstallConfig | undefined) {
  const servers = (config?.config as { mcpServers?: Record<string, Record<string, unknown>> } | undefined)
    ?.mcpServers;
  return servers ? Object.values(servers)[0] : undefined;
}

export function InstallPanel({
  installs,
  hosted,
}: {
  installs: Record<string, InstallConfig>;
  hosted: boolean;
}) {
  const [client, setClient] = useState<(typeof CLIENTS)[number]["id"]>("claude-desktop");
  const [copied, setCopied] = useState(false);
  const current = installs[client] ?? Object.values(installs)[0];
  const label = CLIENTS.find((c) => c.id === client)?.label ?? "Claude";
  const entry = firstServer(current);
  const remoteUrl = typeof entry?.url === "string" ? entry.url : null;
  const isHosted = hosted && Boolean(remoteUrl);

  const snippet = useMemo(() => {
    if (isHosted && remoteUrl) return remoteUrl;
    if (current?.config) return JSON.stringify(current.config, null, 2);
    return "";
  }, [current, isHosted, remoteUrl]);

  const preview = isHosted && remoteUrl ? remoteUrl.replace(/^https?:\/\//, "") : snippet;

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  const chatgptBlocked = !isHosted && label === "ChatGPT";

  return (
    <aside
      className="flex flex-col gap-3.5 rounded-[20px] border border-[var(--sunumcp-line)] bg-white p-[22px]"
      style={{ boxShadow: "0 10px 30px rgba(15,31,25,0.06)" }}
    >
      <h2 className="m-0 font-[family-name:var(--font-display)] text-[18px] font-extrabold">
        Installer
      </h2>

      <div
        role="tablist"
        aria-label="Assistant"
        className="grid gap-1 rounded-xl bg-[var(--sunumcp-bg-soft)] p-1"
        style={{ gridTemplateColumns: "1fr 1fr" }}
      >
        {CLIENTS.map((c) => {
          const on = c.id === client;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setClient(c.id)}
              className="rounded-[9px] px-1.5 py-2 text-[13px] font-semibold"
              style={{
                background: on ? "#FFFFFF" : "transparent",
                color: on ? "#0F1F19" : "#55645D",
                boxShadow: on ? "0 1px 3px rgba(15,31,25,0.12)" : "none",
              }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {isHosted ? (
        <div className="flex items-center gap-2 rounded-[10px] bg-[var(--sunumcp-bg-soft)] py-1 pr-1 pl-3">
          <code className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-[family-name:var(--font-mono)] text-xs text-[#0B3B2D]">
            {preview}
          </code>
          <button
            type="button"
            onClick={copy}
            aria-label="Copier l’adresse"
            className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg border border-[var(--sunumcp-line-2)] bg-white"
          >
            {copied ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0E5A43" strokeWidth="2.4">
                <path d="M5 12l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#33433C" strokeWidth="2">
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V5a1 1 0 0 1 1-1h10" />
              </svg>
            )}
          </button>
        </div>
      ) : (
        <pre className="m-0 max-h-36 overflow-auto rounded-[10px] bg-[var(--sunumcp-bg-soft)] px-3 py-2.5 font-[family-name:var(--font-mono)] text-[11px] leading-relaxed text-[#0B3B2D]">
          {snippet || "Configuration indisponible"}
        </pre>
      )}

      <p className="m-0 text-[13px] leading-relaxed text-[var(--sunumcp-muted-2)]">
        {isHosted ? HINTS_HOSTED[label] : HINTS_LOCAL[label]}
      </p>

      <button
        type="button"
        onClick={copy}
        disabled={chatgptBlocked || !snippet}
        className="flex items-center justify-center gap-2 rounded-[11px] bg-[var(--sunumcp-green)] px-4 py-3 text-[15px] font-bold text-white hover:bg-[var(--sunumcp-green-hover)] disabled:opacity-50"
        style={{ color: "#ffffff" }}
      >
        {copied ? "Copié" : isHosted ? (label === "ChatGPT" ? "Copier l’adresse" : `Ajouter à ${label}`) : "Copier la configuration"}
      </button>
    </aside>
  );
}
