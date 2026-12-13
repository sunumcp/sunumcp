"""Generate one-click MCP client configs."""

from app.models.schemas import InstallConfig, ServerDetail

CLIENTS = [
    {"id": "claude-desktop", "name": "Claude Desktop", "transports": ["stdio", "http"]},
    {"id": "cursor", "name": "Cursor", "transports": ["stdio", "http"]},
    {"id": "vscode", "name": "VS Code", "transports": ["stdio", "http"]},
    {"id": "chatgpt", "name": "ChatGPT", "transports": ["http"]},
]


def build_install(server: ServerDetail, client: str) -> InstallConfig:
    name = server.name
    if server.hosted_by_hub and server.remote_url:
        http_config = {
            "mcpServers": {
                name: {
                    "url": server.remote_url,
                }
            }
        }
        hint = (
            f"Ajoutez l’URL distante du serveur de référence {name} "
            f"dans {client}. Rate limit : anonymes limités ; créez une clé pour plus de quota."
        )
        return InstallConfig(client=client, server_id=server.id, config=http_config, hint=hint)

    # Local / uvx style fallback
    stdio_config = {
        "mcpServers": {
            name: {
                "command": "uvx",
                "args": ["--from", f"sunumcp-server-{name}", "sunumcp-mcp"],
            }
        }
    }
    hint = (
        f"Installation locale via uvx pour {name}. "
        "Le hub n’héberge pas encore ce serveur en HTTP."
    )
    return InstallConfig(client=client, server_id=server.id, config=stdio_config, hint=hint)
