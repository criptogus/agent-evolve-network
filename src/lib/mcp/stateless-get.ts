/** Stateless MCP supports POST responses, not a persistent GET notification stream. */
export function statelessMcpGetResponse(
  request: Request,
  corsHeaders: Record<string, string>,
): Response | null {
  if (request.method !== "GET") return null;
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message: "GET notification streams are not supported. Send JSON-RPC requests with POST.",
      },
      id: null,
    }),
    {
      status: 405,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        Allow: "POST, DELETE, OPTIONS",
      },
    },
  );
}