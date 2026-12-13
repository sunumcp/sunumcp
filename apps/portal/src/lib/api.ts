const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ServerSummary = {
  id: string;
  name: string;
  description: string;
  category: string;
  country: string;
  languages: string[];
  verification: "none" | "scanned" | "verified";
  publisher: string;
  tools_count: number;
  hosted_by_hub: boolean;
  license?: string | null;
  updated_at?: string | null;
};

export type ServerTool = {
  name: string;
  description: string;
  read_only: boolean;
  input_schema?: {
    type?: string;
    properties?: Record<string, { type?: string; description?: string }>;
    required?: string[];
  };
};

export type ScanCheck = {
  id: string;
  engine: string;
  status: "ok" | "failed" | "skipped" | "pending" | string;
  finding_count: number;
};

export type ServerDetail = ServerSummary & {
  repository?: string | null;
  version?: string | null;
  remote_url?: string | null;
  tools: ServerTool[];
  scan_summary?: string | null;
  scan_checks?: ScanCheck[];
};

export type InstallConfig = {
  client: string;
  server_id: string;
  config: Record<string, unknown>;
  hint: string;
};

export type ToolSearchHit = {
  server_id: string;
  server_name: string;
  tool: string;
  description: string;
  read_only: boolean;
};

export type SearchResult = {
  query: string;
  total: number;
  servers: ServerSummary[];
  tools: ToolSearchHit[];
};

function normalizeServer(raw: Record<string, unknown>): ServerSummary {
  const verification = raw.verification;
  const v =
    verification === "none" || verification === "scanned" || verification === "verified"
      ? verification
      : "none";

  let updatedAt: string | null = null;
  if (typeof raw.updated_at === "string") updatedAt = raw.updated_at;
  else if (raw.updated_at != null) updatedAt = String(raw.updated_at);

  return {
    id: String(raw.id ?? ""),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    category: String(raw.category ?? ""),
    country: String(raw.country ?? ""),
    languages: Array.isArray(raw.languages) ? raw.languages.map(String) : [],
    verification: v,
    publisher: String(raw.publisher ?? ""),
    tools_count: typeof raw.tools_count === "number" ? raw.tools_count : 0,
    hosted_by_hub: Boolean(raw.hosted_by_hub),
    license: typeof raw.license === "string" ? raw.license : null,
    updated_at: updatedAt,
  };
}

export async function searchServers(
  q = "",
  opts?: {
    category?: string;
    country?: string;
    verified?: boolean;
    cache?: RequestCache;
  },
): Promise<SearchResult> {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (opts?.category) params.set("category", opts.category);
  if (opts?.country) params.set("country", opts.country);
  if (opts?.verified) params.set("verified", "true");
  const qs = params.toString();
  const cacheMode = opts?.cache ?? "default";
  const res = await fetch(`${API_URL}/api/v1/search${qs ? `?${qs}` : ""}`, {
    ...(cacheMode === "no-store"
      ? { cache: "no-store" as const }
      : { next: { revalidate: 30 } }),
  });
  if (!res.ok) throw new Error("API search failed");
  const data = (await res.json()) as Partial<SearchResult> & {
    servers?: Record<string, unknown>[];
  };
  const servers = (data.servers ?? []).map((s) =>
    normalizeServer(s as Record<string, unknown>),
  );
  return {
    query: data.query ?? q,
    total: data.total ?? servers.length,
    servers,
    tools: data.tools ?? [],
  };
}

export async function getServer(id: string): Promise<ServerDetail> {
  const res = await fetch(`${API_URL}/api/v1/servers/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Server not found");
  const raw = (await res.json()) as Record<string, unknown>;
  const base = normalizeServer(raw);
  const toolsRaw = Array.isArray(raw.tools) ? raw.tools : [];
  return {
    ...base,
    repository: typeof raw.repository === "string" ? raw.repository : null,
    version: typeof raw.version === "string" ? raw.version : null,
    remote_url: typeof raw.remote_url === "string" ? raw.remote_url : null,
    scan_summary: typeof raw.scan_summary === "string" ? raw.scan_summary : null,
    scan_checks: Array.isArray(raw.scan_checks)
      ? raw.scan_checks
          .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === "object")
          .map((c) => ({
            id: String(c.id ?? ""),
            engine: String(c.engine ?? ""),
            status: String(c.status ?? "skipped"),
            finding_count: typeof c.finding_count === "number" ? c.finding_count : 0,
          }))
      : [],
    tools: toolsRaw.map((t) => {
      const tool = t as Record<string, unknown>;
      return {
        name: String(tool.name ?? ""),
        description: String(tool.description ?? ""),
        read_only: Boolean(tool.read_only),
        input_schema:
          tool.input_schema && typeof tool.input_schema === "object"
            ? (tool.input_schema as ServerTool["input_schema"])
            : {},
      };
    }),
  };
}

export async function getInstall(id: string, client = "cursor"): Promise<InstallConfig> {
  const res = await fetch(
    `${API_URL}/api/v1/servers/${encodeURIComponent(id)}/install?client=${client}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error("Install config failed");
  return res.json();
}

export type SandboxSession = {
  id: string;
  status: string;
  tool?: string | null;
  result?: unknown;
  error?: string | null;
};

export async function startSandbox(
  serverId: string,
  tool: string,
  arguments_: Record<string, unknown>,
): Promise<SandboxSession> {
  const res = await fetch(`${API_URL}/api/v1/sandbox/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ server_id: serverId, tool, arguments: arguments_ }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Sandbox start failed");
  }
  return res.json();
}

export async function getSandbox(id: string): Promise<SandboxSession> {
  const res = await fetch(`${API_URL}/api/v1/sandbox/sessions/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Sandbox session not found");
  return res.json();
}

export async function listRequests() {
  const res = await fetch(`${API_URL}/api/v1/requests`, { next: { revalidate: 60 } });
  if (!res.ok) return [];
  return res.json();
}
