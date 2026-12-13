# Security policy

SunuMCP is a public registry plus scan. **Do not** file vulnerabilities as GitHub issues (they are public).

## Reporting a vulnerability

Use a [private GitHub advisory](https://github.com/sunumcp/sunumcp/security/advisories/new):

1. **Security** → **Advisories** → **New draft security advisory**  
   or **Report a vulnerability**
2. Describe impact, versions / commits, and how to reproduce **without** a ready-to-run attack payload
3. We acknowledge within **7 days**

Use another channel only if private reporting is unavailable.

## Scope

**In scope:** portal, product API, scan/sandbox workers, hub reference servers, secrets leaked in this repo.

**Out of scope:** **community** MCP servers (the publisher’s host). Report on their listing / repo; the hub can delist.

## Secrets

Never commit `.env`, GitHub keys, or S3 tokens. `.gitignore` ignores `.env` and `.env.*` (except `.env.example`).

If a secret was pushed: **revoke it first**, then open a private report.
