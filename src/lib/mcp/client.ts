import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { getValidAccessToken, refreshSwiggyToken } from "./oauth.ts";
import { readToolData } from "./read-result.ts";

/**
 * Raw Streamable HTTP MCP client for Swiggy Food (`POST https://mcp.swiggy.com/food`).
 * Ref: https://mcp.swiggy.com/builders/docs/reference/protocol.md
 *      https://mcp.swiggy.com/builders/docs/build/connect-with-mcp-sdk.md
 *
 * Stateless JSON mode: no Mcp-Session-Id issued; every request carries Bearer token (or guest call).
 * Rate-limit hygiene: never retry non-idempotent `place_food_order`.
 */
const FOOD_ENDPOINT =
  process.env.SWIGGY_MCP_FOOD_URL ?? "https://mcp.swiggy.com/food";

const NON_IDEMPOTENT_TOOLS = new Set(["place_food_order"]);

async function createFoodClient(bearerToken?: string | null): Promise<Client> {
  const headers: Record<string, string> = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  const transport = new StreamableHTTPClientTransport(new URL(FOOD_ENDPOINT), {
    requestInit: { headers },
  });
  const client = new Client({
    name: "swiggy-squad-prototype",
    version: "0.1.0",
  });
  await client.connect(transport);
  return client;
}

export async function callFoodTool<T = Record<string, unknown>>(
  name: string,
  args: Record<string, unknown>,
  options?: { allowGuest?: boolean; maxRetries?: number }
): Promise<T> {
  const token = await getValidAccessToken();
  if (!token && !options?.allowGuest) {
    const err = new Error(
      "Swiggy MCP authentication required. Sign in via /api/mcp/auth/start or switch to demo mode."
    ) as Error & { status?: number };
    err.status = 401;
    throw err;
  }

  const maxRetries = NON_IDEMPOTENT_TOOLS.has(name)
    ? 0
    : (options?.maxRetries ?? 2);

  let attempt = 0;
  let activeToken = token;

  while (true) {
    try {
      const client = await createFoodClient(activeToken);
      const raw = (await client.callTool({
        name,
        arguments: args,
      })) as CallToolResult;
      return readToolData<T>(raw);
    } catch (e: unknown) {
      const err = e as { status?: number; code?: number; message?: string };
      const isAuthErr = err?.status === 401 || err?.code === -32001;
      const isRateLimit = err?.status === 429 || err?.code === -32000;
      const isTransient =
        err?.status === 502 || err?.status === 503 || err?.status === 504;

      if (isAuthErr && attempt === 0 && activeToken) {
        attempt++;
        try {
          const refreshed = await refreshSwiggyToken();
          activeToken = refreshed.accessToken;
          continue;
        } catch {
          throw e;
        }
      }

      if (
        !NON_IDEMPOTENT_TOOLS.has(name) &&
        (isRateLimit || isTransient) &&
        attempt < maxRetries
      ) {
        const delayMs = Math.min(8000, 500 * Math.pow(2, attempt)) + Math.random() * 200;
        attempt++;
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }

      throw e;
    }
  }
}

export async function listAvailableFoodTools(): Promise<string[]> {
  const token = await getValidAccessToken();
  const client = await createFoodClient(token);
  const { tools } = await client.listTools();
  return tools.map((t) => t.name);
}

