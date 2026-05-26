import type { FastifyReply, FastifyRequest } from "fastify";
import { TextChannel } from "discord.js";

import { client } from "../lib/gateway.js";
import { channelFor } from "../lib/routing.js";

interface RunEvent {
  type: "run.succeeded" | "run.failed" | "run.needs_approval";
  runId: string;
  workflowId: string;
  triggeredBy?: string;
  reason?: string;
  url: string;
}

/**
 * acme-workflows-engine POSTs here for every run state change.
 * We translate that into a Discord message in the channel routed
 * for that workflow.
 */
export async function acmeWebhookRoute(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  const event = req.body as RunEvent;
  const channelId = channelFor(event.workflowId);
  if (!channelId) {
    reply.code(204).send();
    return;
  }
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel || !(channel instanceof TextChannel)) {
    reply.code(202).send({ note: "channel unreachable, dropping event" });
    return;
  }

  const { content, components } = formatEvent(event);
  await channel.send({ content, components });
  reply.code(204).send();
}

function formatEvent(event: RunEvent): { content: string; components: Array<Record<string, unknown>> } {
  switch (event.type) {
    case "run.succeeded":
      return {
        content: `:white_check_mark: **${event.workflowId}** succeeded — <${event.url}|run ${event.runId}>`,
        components: [],
      };
    case "run.failed":
      return {
        content: `:x: **${event.workflowId}** failed${event.reason ? ` — ${event.reason}` : ""} — <${event.url}|run ${event.runId}>`,
        components: [],
      };
    case "run.needs_approval":
      return {
        content: `:hourglass: **${event.workflowId}** needs approval — <${event.url}|run ${event.runId}>`,
        components: [
          {
            type: 1, // ACTION_ROW
            components: [
              { type: 2, style: 3, label: "Approve", custom_id: `acme:approve:${event.runId}` },
              { type: 2, style: 4, label: "Reject", custom_id: `acme:reject:${event.runId}` },
            ],
          },
        ],
      };
  }
}
