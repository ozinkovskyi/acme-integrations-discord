# Runbook

## Notifications not appearing

**Symptom**: a workflow ran, but no Discord message posted to the expected channel.

**Diagnostic ladder**:
1. Was the webhook delivered? Check our `acme/webhook` endpoint's access log.
2. Did `channelFor(workflowId)` return a channel id? Check `channel-routing.yaml`. The `*` fallback should cover everything.
3. Is the bot actually in that channel? Bot must have **Send Messages** in that specific channel's permissions overrides, even if the role has the permission globally.
4. Is the gateway connected? `/health` returns OK as long as the HTTP server is up — it does NOT check the gateway. Look at logs for `discord gateway connected`.

## Bot offline

**Symptom**: Discord shows the bot as offline; gateway never reconnects.

**Causes**:
- Invalid `DISCORD_BOT_TOKEN` (rotated and not updated)
- Rate-limited by Discord (rare — only after token reset spam)
- Process exited and wasn't restarted

**Response**: restart the process. If still broken, manually reset the token in the Discord Developer Portal and update the env var.

## Slash commands missing in a server

After `pnpm register`, global commands take up to an hour to appear. Faster for dev: use guild-scoped registration (TODO in the codebase). For prod, just wait, or kick + re-invite the bot to that server.

## Interactions endpoint signature failures

**Symptom**: Discord shows "URL unreachable" or "Invalid public key" when trying to save the endpoint URL.

**Causes**:
- `DISCORD_PUBLIC_KEY` env doesn't match the public key in the dev portal
- Endpoint not reachable from the public internet
- Endpoint is responding too slowly (Discord times out at ~3s)

**Response**: Confirm the public key (it's safe to log — it's a public key). Confirm the URL is reachable with `curl -X POST <url> -H 'content-type: application/json' -d '{}'` and that returns 401 (signature missing) — which means it would have responded had Discord provided a valid signature.

## SLO

- 99% of run notifications appear in Discord within 3s of Acme run state change
- 99% of slash-command responses < 1s
- Gateway uptime > 99.5% (excluding Discord-side outages)
