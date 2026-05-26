import { request } from "undici";

const BASE = process.env.ACME_BASE_URL ?? "https://api.acmeworkflow.example/v1";
const KEY = process.env.ACME_API_KEY ?? "dev-only-api-key";

export interface Run {
  id: string;
  workflowId: string;
  status: "queued" | "running" | "succeeded" | "failed" | "paused";
  startedAt: string;
  completedAt?: string;
}

export const acmeClient = {
  async triggerRun(workflowId: string, input: Record<string, unknown>): Promise<Run> {
    const res = await request(`${BASE}/workflows/${workflowId}/runs`, {
      method: "POST",
      headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ input }),
    });
    if (res.statusCode !== 202) throw new Error(`acme returned ${res.statusCode}`);
    return (await res.body.json()) as Run;
  },

  async getRun(runId: string): Promise<Run> {
    const res = await request(`${BASE}/runs/${runId}`, {
      headers: { authorization: `Bearer ${KEY}` },
    });
    if (res.statusCode === 404) throw new Error("run not found");
    return (await res.body.json()) as Run;
  },

  async listRuns(workflowId?: string, limit = 10): Promise<Run[]> {
    const qs = new URLSearchParams();
    if (workflowId) qs.set("workflowId", workflowId);
    qs.set("limit", String(limit));
    const res = await request(`${BASE}/runs?${qs}`, {
      headers: { authorization: `Bearer ${KEY}` },
    });
    return (await res.body.json()) as Run[];
  },

  async resumeRun(runId: string, decision: "approved" | "rejected"): Promise<Run> {
    const res = await request(`${BASE}/runs/${runId}/resume`, {
      method: "POST",
      headers: { authorization: `Bearer ${KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    return (await res.body.json()) as Run;
  },
};
