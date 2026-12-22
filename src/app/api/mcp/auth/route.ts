import { NextResponse } from "next/server";
import {
  clearTokenSession,
  getTokenSession,
  startSwiggyOAuthFlow,
} from "@/lib/mcp/oauth";
import { listAvailableFoodTools } from "@/lib/mcp/client";

export async function GET() {
  const session = getTokenSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    expiresAt: session?.expiresAt ?? null,
    scope: session?.scope ?? null,
    endpoint: process.env.SWIGGY_MCP_FOOD_URL ?? "https://mcp.swiggy.com/food",
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      action?: "start" | "logout" | "tools";
    };
    if (body.action === "logout") {
      clearTokenSession();
      return NextResponse.json({ ok: true, authenticated: false });
    }
    if (body.action === "tools") {
      const tools = await listAvailableFoodTools();
      return NextResponse.json({ count: tools.length, tools });
    }
    const { authorizeUrl, state } = await startSwiggyOAuthFlow();
    return NextResponse.json({ authorizeUrl, state });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Swiggy OAuth error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

