import nacl from "tweetnacl";

const PUBLIC_KEY = process.env.DISCORD_PUBLIC_KEY ?? "";

/**
 * Verify Discord's Ed25519 signature on an interaction body.
 * Discord docs: https://discord.com/developers/docs/interactions/overview#setting-up-an-endpoint
 *
 * Constant-time inside tweetnacl. Returns false on any decode error
 * rather than throwing — Discord's "ping" verification depends on the
 * 401 path being reliable.
 */
export function verifyInteractionSignature(
  body: string,
  signature: string | undefined,
  timestamp: string | undefined,
): boolean {
  if (!signature || !timestamp || !PUBLIC_KEY) return false;
  try {
    return nacl.sign.detached.verify(
      Buffer.from(timestamp + body),
      Buffer.from(signature, "hex"),
      Buffer.from(PUBLIC_KEY, "hex"),
    );
  } catch {
    return false;
  }
}
