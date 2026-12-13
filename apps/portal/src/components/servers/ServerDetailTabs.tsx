"use client";

import { useEffect, useMemo, useState } from "react";
import { getSandbox, startSandbox, type ServerDetail, type ServerTool } from "@/lib/api";

type CheckStatus = "ok" | "failed" | "skipped" | "pending";

function securityRows(server: ServerDetail): Array<{ label: string; detail: string; status: CheckStatus }> {
  const byId = Object.fromEntries((server.scan_checks ?? []).map((c) => [c.id, c]));
  const row = (id: string, label: string, engineLabel: string) => {
    const c = byId[id];
    const status: CheckStatus =
      c?.status === "ok" || c?.status === "failed" || c?.status === "skipped" ? c.status : "pending";
    const engine = c?.engine && c.engine !== "sast-skipped" && c.engine !== "deps-skipped" ? c.engine : engineLabel;
    let detail = engine;
    if (status === "failed") detail = `${engine} · ${c?.finding_count ?? 0}`;
    else if (status === "skipped") detail = `${engineLabel} · non exécuté`;
    else if (status === "pending") detail = "en attente d’un scan";
    return { label, detail, status };
  };
  return [
    row("secrets", "Aucun secret dans le code", "gitleaks"),
    row("sast", "Aucun motif de code dangereux", "Semgrep"),
    row("deps", "Dépendances (HIGH / CRITICAL)", "Trivy"),
    {
      label: "Démarre et liste ses outils en conteneur isolé",
      detail: "Sonde MCP · pas encore",
      status: "pending",
    },
    {
      label: "Code et éditeur relus",
      detail: "Modérateur",
      status: server.verification === "verified" ? "ok" : "pending",
    },
  ];
}

function schemaTypeLabel(type?: string, name?: string) {
  if (name === "date" || type === "date") return "AAAA-MM-JJ";
  if (type === "integer" || type === "number") return "entier";
  if (type === "boolean") return "booléen";
  if (type === "array") return "liste";
  if (type === "object") return "objet";
  if (type === "string") return "texte";
  return type || "texte";
}

function toolParamsLabel(tool: ServerTool): string {
  const props = tool.input_schema?.properties ?? {};
  const entries = Object.entries(props);
  if (entries.length === 0) return "aucun";
  return entries.map(([name, spec]) => `${name}: ${schemaTypeLabel(spec?.type, name)}`).join(", ");
}

function toolVisual(name: string) {
  if (name.includes("list")) {
    return {
      bg: "#E2F1EA",
      fg: "#0E5A43",
      icon: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
    };
  }
  if (name.includes("next") || name.includes("time") || name.includes("prayer")) {
    return {
      bg: "#FBEBDD",
      fg: "#9A4521",
      icon: "M12 7v5l3 2M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9z",
    };
  }
  return {
    bg: "#E2F1EA",
    fg: "#0E5A43",
    icon: "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 14l2 2 4-4",
  };
}

export function ServerDetailTabs({ server }: { server: ServerDetail }) {
  const [tab, setTab] = useState<"outils" | "essayer" | "securite">("outils");
  const [focus, setFocus] = useState(server.tools[0]?.name ?? "");
  const [argValues, setArgValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [response, setResponse] = useState<string>('{\n  "status": "idle"\n}');
  const [responseLabel, setResponseLabel] = useState("sandbox");
  const active = server.tools.find((t) => t.name === focus) ?? server.tools[0];
  const params = useMemo(() => {
    if (!active) return [];
    return Object.entries(active.input_schema?.properties ?? {});
  }, [active]);
  const canTry = Boolean(server.hosted_by_hub) && Boolean(active?.read_only);

  useEffect(() => {
    if (!sessionId) return;
    let stop = false;
    const tick = async () => {
      try {
        const s = await getSandbox(sessionId);
        if (stop) return;
        if (s.status === "queued") {
          setResponseLabel("sandbox · file");
          setResponse(JSON.stringify({ status: "queued", id: s.id }, null, 2));
          return;
        }
        setSessionId(null);
        setBusy(false);
        if (s.status === "ok") {
          setResponseLabel("sandbox · ok");
          setResponse(JSON.stringify(s.result ?? s, null, 2));
        } else {
          setResponseLabel("sandbox · erreur");
          setResponse(JSON.stringify({ status: s.status, error: s.error }, null, 2));
        }
      } catch (err) {
        if (stop) return;
        setSessionId(null);
        setBusy(false);
        setResponseLabel("sandbox · erreur");
        setResponse(JSON.stringify({ error: String(err) }, null, 2));
      }
    };
    const id = window.setInterval(tick, 700);
    void tick();
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [sessionId]);

  async function launch() {
    if (!active || !canTry || busy) return;
    const args: Record<string, unknown> = {};
    for (const [name, spec] of params) {
      const raw =
        argValues[name] ??
        (name === "date" || name === "date_str" ? "2026-04-04" : name === "year" ? "2026" : "");
      if (spec?.type === "integer" || spec?.type === "number") {
        args[name] = raw === "" ? 0 : Number(raw);
      } else {
        args[name] = raw;
      }
    }
    setBusy(true);
    setResponseLabel("sandbox · file");
    setResponse(JSON.stringify({ status: "queued" }, null, 2));
    try {
      const s = await startSandbox(server.id, active.name, args);
      setSessionId(s.id);
    } catch (err) {
      setBusy(false);
      setResponseLabel("sandbox · erreur");
      setResponse(JSON.stringify({ error: String(err) }, null, 2));
    }
  }

  const tabs = [
    { id: "outils" as const, label: "Outils", count: server.tools.length },
    { id: "essayer" as const, label: "Essayer" },
    { id: "securite" as const, label: "Sécurité" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <nav
        role="tablist"
        aria-label="Sections"
        className="mt-2 flex gap-7 border-b border-[var(--sunumcp-line)]"
      >
        {tabs.map((t) => {
          const on = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.id)}
              className="-mb-px flex items-center gap-2 border-0 bg-transparent pb-3.5 text-[15px] font-bold"
              style={{
                color: on ? "#0F1F19" : "#55645D",
                borderBottom: on ? "2px solid #0E5A43" : "2px solid transparent",
              }}
            >
              {t.label}
              {t.count != null && (
                <span className="rounded-full bg-[var(--sunumcp-bg-soft)] px-2 py-0.5 text-xs font-bold text-[var(--sunumcp-muted)]">
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {tab === "outils" && (
        <div className="overflow-hidden rounded-[18px] border border-[var(--sunumcp-line)]">
          {server.tools.map((tool, i) => {
            const vis = toolVisual(tool.name);
            return (
              <div
                key={tool.name}
                id={`tool-${tool.name}`}
                className="flex flex-wrap items-start gap-4 px-[22px] py-5"
                style={{ borderTop: i ? "1px solid #EDF1EE" : "0" }}
              >
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: vis.bg }}
                >
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke={vis.fg} strokeWidth="1.9">
                    <path d={vis.icon} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5" style={{ flexBasis: 320 }}>
                  <code className="font-[family-name:var(--font-mono)] text-[15px] font-medium text-[#0B3B2D]">
                    {tool.name}
                  </code>
                  <span className="text-[15px] leading-relaxed text-[var(--sunumcp-muted)]">
                    {tool.description}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-[var(--sunumcp-muted-2)]">
                    Paramètres
                    <code className="rounded-md border border-[var(--sunumcp-line)] bg-[var(--sunumcp-bg-soft)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-xs text-[#0B3B2D]">
                      {toolParamsLabel(tool)}
                    </code>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFocus(tool.name);
                    setTab("essayer");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--sunumcp-line-2)] bg-white px-3.5 py-2 text-[13px] font-semibold"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#0F1F19">
                    <path d="M7 4l13 8-13 8z" />
                  </svg>
                  Essayer
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "essayer" && (
        <div className="flex flex-col gap-4 rounded-[18px] border border-[var(--sunumcp-line)] p-6">
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-[200px] flex-1 flex-col gap-1.5 text-[13px] font-semibold text-[var(--sunumcp-muted)]">
              Outil
              <select
                value={active?.name ?? ""}
                onChange={(e) => setFocus(e.target.value)}
                className="rounded-[10px] border border-[var(--sunumcp-line-2)] bg-white px-3 py-2.5 font-[family-name:var(--font-mono)] text-sm"
              >
                {server.tools.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            {params.map(([name]) => (
              <label
                key={name}
                className="flex min-w-[200px] flex-1 flex-col gap-1.5 text-[13px] font-semibold text-[var(--sunumcp-muted)]"
              >
                {name}
                <input
                  type="text"
                  value={argValues[name] ?? (name === "date" || name === "date_str" ? "2026-04-04" : name === "year" ? "2026" : "")}
                  onChange={(e) => setArgValues((prev) => ({ ...prev, [name]: e.target.value }))}
                  className="rounded-[10px] border border-[var(--sunumcp-line-2)] bg-white px-3 py-2.5 font-[family-name:var(--font-mono)] text-sm"
                />
              </label>
            ))}
            <button
              type="button"
              disabled={!canTry || busy}
              onClick={() => void launch()}
              className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--sunumcp-green)] px-[18px] py-3 text-sm font-bold text-white disabled:opacity-60"
              style={{ color: "#ffffff" }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M7 4l13 8-13 8z" />
              </svg>
              {busy ? "En file…" : "Lancer l'appel"}
            </button>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--sunumcp-muted-2)]">
              <span className="tracking-[0.06em]">RÉPONSE</span>
              <span className="text-[var(--sunumcp-green)]">{responseLabel}</span>
            </div>
            <pre className="m-0 overflow-x-auto whitespace-pre-wrap rounded-xl bg-[var(--sunumcp-ink)] px-[18px] py-4 font-[family-name:var(--font-mono)] text-[13px] leading-relaxed text-[#CFE3DA]">
              {response}
            </pre>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--sunumcp-muted-2)]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#55645D" strokeWidth="2">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            {canTry
              ? "Lecture seule, file Redis → worker (machine B). Pas de secrets utilisateur."
              : "Sandbox V1 : serveurs de référence hub, outils lecture seule."}
          </span>
        </div>
      )}

      {tab === "securite" && (
        <div className="flex flex-col gap-3.5">
          <span className="text-sm text-[var(--sunumcp-muted-2)]">
            Version{" "}
            <code className="rounded-md bg-[var(--sunumcp-bg-soft)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[#0B3B2D]">
              {server.version ?? "—"}
            </code>
            {server.scan_summary ? ` · ${server.scan_summary}` : null}
          </span>
          <div className="overflow-hidden rounded-[18px] border border-[var(--sunumcp-line)]">
            {securityRows(server).map((c, i) => {
              const ok = c.status === "ok";
              const failed = c.status === "failed";
              return (
                <div
                  key={c.label}
                  className="flex items-center gap-3.5 px-5 py-4"
                  style={{ borderTop: i ? "1px solid #EDF1EE" : "0" }}
                >
                  <span
                    className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: ok ? "#E2F1EA" : failed ? "#FBEBDD" : "#EDF1EE",
                    }}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={ok ? "#0E5A43" : failed ? "#9A4521" : "#6B7A73"}
                      strokeWidth="3"
                    >
                      <path
                        d={ok ? "M5 12l5 5 9-10" : failed ? "M12 7v6M12 17h.01" : "M5 12h14"}
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <span className="flex-1 text-[15px] font-semibold">{c.label}</span>
                  <span className="text-[13px] text-[var(--sunumcp-muted-2)]">{c.detail}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
