import typer
from rich import print

app = typer.Typer(help="SunuMCP CLI — publier et tester des serveurs MCP.")


@app.command()
def init(name: str = typer.Argument(..., help="Nom du serveur, ex. sn-meteo")) -> None:
    """Créer un squelette de serveur FastMCP (stub)."""
    print(f"[green]sunumcp init[/green] — squelette pour [bold]{name}[/bold] (à implémenter).")


@app.command()
def test() -> None:
    """Lancer les tests locaux du serveur courant (stub)."""
    print("[yellow]sunumcp test[/yellow] — stub V1.")


@app.command()
def publish() -> None:
    """Soumettre le dépôt au hub pour scan (stub)."""
    print("[yellow]sunumcp publish[/yellow] — POST /api/v1/submissions à brancher.")


if __name__ == "__main__":
    app()
