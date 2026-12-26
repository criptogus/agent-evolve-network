import type { supabaseAdmin } from "@/integrations/supabase/client.server";
import { touchTokenIfStale } from "./token-activity.ts";

export async function touchMcpToken(
  client: typeof supabaseAdmin,
  token: { id: string; last_used_at: string | null },
): Promise<void> {
  await touchTokenIfStale(token.last_used_at, async (timestamp, cutoff) => {
    // Recheck the persisted timestamp: concurrent requests/instances must not
    // overwrite activity recorded after this request's verification lookup.
    await client
      .from("mcp_tokens")
      .update({ last_used_at: timestamp })
      .eq("id", token.id)
      .or(`last_used_at.is.null,last_used_at.lte.${cutoff}`);
  });
}