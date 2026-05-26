# acme-integrations-discord

Discord bot for the Acme Workflow platform. Posts workflow run notifications to channels, responds to `/acme` slash commands, and handles interactive button approvals.

## Capabilities

- **Run notifications** — succeed/fail/needs-approval posts to a configured channel
- **Slash commands** — `/acme run <workflow-id>` triggers a workflow from Discord
- **Approval buttons** — paused runs post a message with Approve/Reject buttons
- **Per-channel routing** — different workflow groups can target different channels via `channel-routing.yaml`

## Architecture

```
acme-workflows-engine ──HTTP──► acme-integrations-discord ──gateway──► Discord
                              ◄──interactions──
                              ──HTTP──► acme-api-gateway (resume runs)
```

We use both the **gateway** (for outbound messages) and the **interactions endpoint** (for slash commands + buttons — Discord HTTP-pushes these to us).

## Quickstart

```bash
pnpm install
pnpm dev    # listens on :3014 for interactions; gateway connects on its own
```

Required env:
- `DISCORD_APP_ID`
- `DISCORD_PUBLIC_KEY` (used to verify interactions)
- `DISCORD_BOT_TOKEN`
- `ACME_BASE_URL`

## Docs

- [Setup](./docs/setup.md)
- [Permissions](./docs/permissions.md)
- [Runbook](./docs/runbook.md)
