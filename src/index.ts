import Fastify from "fastify";
import rawBody from "@fastify/raw-body";

import { verifyInteractionSignature } from "./lib/signing.js";
import { startGateway } from "./lib/gateway.js";
import { handleInteraction } from "./handlers/interactions.js";
import { acmeWebhookRoute } from "./handlers/acme-webhook.js";

const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? "info" } });

await app.register(rawBody, { global: false, runFirst: true });

app.post(
  "/discord/interactions",
  { config: { rawBody: true } },
  async (req, reply) => {
    const signature = req.headers["x-signature-ed25519"] as string;
    const timestamp = req.headers["x-signature-timestamp"] as string;
    const body = (req as { rawBody?: string }).rawBody ?? "";

    if (!verifyInteractionSignature(body, signature, timestamp)) {
      reply.code(401).send({ error: "invalid signature" });
      return;
    }

    const interaction = JSON.parse(body);
    const result = await handleInteraction(interaction);
    reply.code(200).send(result);
  },
);

app.post("/acme/webhook", acmeWebhookRoute);

app.get("/health", async () => ({ status: "ok" }));

await startGateway();

const port = Number(process.env.PORT ?? 3014);
await app.listen({ port, host: "0.0.0.0" });
app.log.info({ port }, "acme-integrations-discord listening");
