# Setup

## Create the Discord application

1. https://discord.com/developers/applications → **New Application** → "Acme Workflow"
2. Note the **Application ID** → set `DISCORD_APP_ID`
3. **Public Key** (on the General page) → set `DISCORD_PUBLIC_KEY`
4. Tab **Bot** → **Reset Token** → copy → set `DISCORD_BOT_TOKEN`. We never display the bot token in logs.

## Configure the interactions endpoint

In the application's **General Information** tab:

- **Interactions Endpoint URL**: `https://discord.acmeworkflow.example/discord/interactions`

Discord pings this URL with a signed payload of type `1`. Our `/discord/interactions` handler returns `{type: 1}` to ack. If the public key is wrong, Discord rejects the save with a clear error.

## Add the bot to a server

Generate an invite URL:

```
https://discord.com/oauth2/authorize?client_id=<DISCORD_APP_ID>&permissions=2147485696&scope=bot+applications.commands
```

Permission integer `2147485696` = Send Messages + Embed Links + Use Application Commands. See [permissions.md](./permissions.md) for the full breakdown.

## Register slash commands

After editing `discord-app.config.yaml`:

```bash
pnpm register
```

This `PUT`s the commands array to Discord. Global commands take up to an hour to propagate. For dev iteration, register against a single guild instead by setting `DISCORD_DEV_GUILD_ID` and using `scripts/register-commands.ts --guild` (TODO: not implemented yet — current script only pushes globally).

## Verify

In the configured server, type `/acme` — Discord's autocomplete should show `run`, `status`, `list`. Run `/acme list` to confirm round-trip.

## Per-guild command registration (TODO)

The current `scripts/register-commands.ts` only registers globally. Add a `--guild <id>` mode that targets `applications/{app_id}/guilds/{guild_id}/commands` for faster dev iteration (no 1-hour propagation).
