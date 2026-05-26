import { acmeClient } from "../lib/acme-client.js";

const INTERACTION_PING = 1;
const INTERACTION_APPLICATION_COMMAND = 2;
const INTERACTION_MESSAGE_COMPONENT = 3;

interface Interaction {
  type: number;
  data?: {
    name?: string;
    custom_id?: string;
    options?: Array<{ name: string; type: number; value?: string; options?: Interaction["data"]["options"] }>;
  };
}

/**
 * Top-level interactions router.
 *
 * Discord requires a response within 3s. For long-running work we'd
 * normally return type=5 (deferred) and follow up via response_url,
 * but our actions here are all near-instant API calls.
 */
export async function handleInteraction(interaction: Interaction): Promise<unknown> {
  if (interaction.type === INTERACTION_PING) {
    return { type: 1 }; // PONG
  }
  if (interaction.type === INTERACTION_APPLICATION_COMMAND) {
    return handleSlash(interaction);
  }
  if (interaction.type === INTERACTION_MESSAGE_COMPONENT) {
    return handleComponent(interaction);
  }
  return { type: 4, data: { content: "Unhandled interaction type." } };
}

async function handleSlash(interaction: Interaction): Promise<unknown> {
  if (interaction.data?.name !== "acme") {
    return { type: 4, data: { content: "Unknown command." } };
  }
  const sub = interaction.data.options?.[0];
  if (!sub) return { type: 4, data: { content: "Missing subcommand." } };

  const arg = (name: string): string | undefined =>
    sub.options?.find((o) => o.name === name)?.value;

  switch (sub.name) {
    case "run": {
      const workflowId = arg("workflow_id");
      if (!workflowId) return { type: 4, data: { content: "Missing workflow_id." } };
      const inputText = arg("input");
      let input: Record<string, unknown> = {};
      if (inputText) {
        try {
          input = JSON.parse(inputText);
        } catch {
          return { type: 4, data: { content: "Could not parse input JSON." } };
        }
      }
      const run = await acmeClient.triggerRun(workflowId, input);
      return { type: 4, data: { content: `Triggered \`${workflowId}\` as run \`${run.id}\`` } };
    }
    case "status": {
      const runId = arg("run_id");
      if (!runId) return { type: 4, data: { content: "Missing run_id." } };
      const run = await acmeClient.getRun(runId);
      return { type: 4, data: { content: `Run \`${run.id}\`: **${run.status}**` } };
    }
    case "list": {
      const workflowId = arg("workflow_id");
      const runs = await acmeClient.listRuns(workflowId, 5);
      const lines = runs.map((r) => `• \`${r.id}\` ${r.workflowId} — ${r.status}`);
      return { type: 4, data: { content: lines.join("\n") || "No runs." } };
    }
    default:
      return { type: 4, data: { content: `Unknown subcommand: ${sub.name}` } };
  }
}

async function handleComponent(interaction: Interaction): Promise<unknown> {
  const customId = interaction.data?.custom_id ?? "";
  // Format: acme:approve:<runId>  OR  acme:reject:<runId>
  const [ns, action, runId] = customId.split(":");
  if (ns !== "acme") return { type: 6 }; // DEFERRED_UPDATE_MESSAGE
  if (!runId) return { type: 4, data: { content: "Bad button payload." } };

  if (action === "approve") {
    await acmeClient.resumeRun(runId, "approved");
    return { type: 7, data: { content: `:white_check_mark: Approved \`${runId}\`.`, components: [] } };
  }
  if (action === "reject") {
    await acmeClient.resumeRun(runId, "rejected");
    return { type: 7, data: { content: `:x: Rejected \`${runId}\`.`, components: [] } };
  }
  return { type: 4, data: { content: `Unknown action: ${action}` } };
}
