import { readFileSync, existsSync } from "node:fs";
import { parse as parseYaml } from "yaml";

interface Route {
  pattern: string;
  channel_id: string;
}

let _routes: Route[] | null = null;

function loadRoutes(): Route[] {
  if (_routes) return _routes;
  const path = process.env.CHANNEL_ROUTING_PATH ?? "channel-routing.yaml";
  if (!existsSync(path)) {
    _routes = [];
    return _routes;
  }
  const parsed = parseYaml(readFileSync(path, "utf8")) as { routes?: Route[] };
  _routes = parsed.routes ?? [];
  return _routes;
}

/**
 * Resolve the channel id for a given workflow id by matching against
 * the routes in `channel-routing.yaml`. Patterns use shell-glob style:
 * `*` matches anything, `?` matches one char. First match wins.
 */
export function channelFor(workflowId: string): string | null {
  for (const route of loadRoutes()) {
    if (matchGlob(workflowId, route.pattern)) return route.channel_id;
  }
  return null;
}

function matchGlob(value: string, pattern: string): boolean {
  // Convert a tiny subset of glob syntax to a RegExp. We support `*` and `?`.
  const re = new RegExp(
    "^" +
      pattern
        .replace(/[.+^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*")
        .replace(/\?/g, ".") +
      "$",
  );
  return re.test(value);
}
