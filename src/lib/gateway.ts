import { Client, GatewayIntentBits } from "discord.js";

const TOKEN = process.env.DISCORD_BOT_TOKEN ?? "";

export const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
  ],
});

client.on("ready", () => {
  // eslint-disable-next-line no-console
  console.log(`discord gateway connected as ${client.user?.tag}`);
});

client.on("error", (err) => {
  // eslint-disable-next-line no-console
  console.error("discord gateway error:", err);
});

export async function startGateway(): Promise<void> {
  if (!TOKEN) {
    // eslint-disable-next-line no-console
    console.warn("DISCORD_BOT_TOKEN not set — skipping gateway connection (dev mode)");
    return;
  }
  await client.login(TOKEN);
}
