/**
 * Push the slash-command definitions in `discord-app.config.yaml` to
 * Discord's API. Run once after every change to that file.
 */
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { request } from "undici";

const APP_ID = process.env.DISCORD_APP_ID;
const TOKEN = process.env.DISCORD_BOT_TOKEN;

if (!APP_ID || !TOKEN) {
  console.error("DISCORD_APP_ID and DISCORD_BOT_TOKEN must be set");
  process.exit(1);
}

const config = parseYaml(readFileSync("discord-app.config.yaml", "utf8")) as {
  commands: Array<Record<string, unknown>>;
};

const url = `https://discord.com/api/v10/applications/${APP_ID}/commands`;
const res = await request(url, {
  method: "PUT",
  headers: {
    authorization: `Bot ${TOKEN}`,
    "content-type": "application/json",
  },
  body: JSON.stringify(config.commands),
});

if (res.statusCode >= 200 && res.statusCode < 300) {
  console.log("commands registered");
} else {
  console.error("failed:", res.statusCode, await res.body.text());
  process.exit(1);
}
