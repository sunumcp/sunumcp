export default function DocsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 prose-headings:font-semibold">
      <h1 className="text-3xl font-semibold">Documentation V1</h1>
      <p className="mt-4 text-[var(--sunumcp-muted)]">
        SunuMCP indexe des serveurs MCP africains, les scanne, et facilite
        l’installation dans les clients agents. Skills, agents et paiements :
        plus tard.
      </p>
      <h2 className="mt-8 text-xl font-semibold">API</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--sunumcp-muted)]">
        <li>
          <code>GET /api/v1/search</code>
        </li>
        <li>
          <code>GET /api/v1/servers/{"{id}"}</code>
        </li>
        <li>
          <code>GET /api/v1/servers/{"{id}"}/install?client=cursor</code>
        </li>
        <li>
          <code>GET /api/v1/tools?q=</code>
        </li>
      </ul>
      <h2 className="mt-8 text-xl font-semibold">CLI</h2>
      <pre className="mt-2 overflow-x-auto rounded-lg bg-[var(--sunumcp-green-dark)] p-4 text-sm text-[#cfe3da]">
        {`sunumcp init
sunumcp test
sunumcp publish`}
      </pre>
    </div>
  );
}
