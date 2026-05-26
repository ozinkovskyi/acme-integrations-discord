# Permissions

## Bot permissions

| Permission | Bit | Why |
|---|---|---|
| Send Messages | `1 << 11` | Post run notifications |
| Embed Links | `1 << 14` | Render rich preview for run URLs |
| Use Application Commands | `1 << 31` | Register and use `/acme` slash commands |

Total integer: **2147485696**.

## Intents

| Intent | Why |
|---|---|
| Guilds | Receive `GUILD_CREATE` events to discover channels we can post to |
| GuildMessages | Required for interaction events in guild contexts |
| DirectMessages | Allow per-user approval notifications (planned) |

## What we don't ask for

- `MESSAGE_CONTENT` intent — we never read user messages. Slash commands and components carry their data in `data.options` / `data.custom_id`, not in message content.
- `GUILD_MEMBERS` intent — we don't enumerate members; approval mentions use IDs from Acme.
- Administrator — never. The bot doesn't need it.

## Why no MESSAGE_CONTENT intent

Discord gated this intent in late 2022. Apps that don't actually need message text (slash-command-driven apps like ours) should not request it — Discord requires verified apps with >100 servers to apply for it explicitly, and it's a red flag if you ask for it without justification.
