import { NextRequest, NextResponse } from "next/server";
import { exchangeSwiggyCode } from "@/lib/mcp/oauth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.redirect(
      new URL(`/ops?mcp_error=${encodeURIComponent(error)}`, req.url)
    );
  }
  if (!code || !state) {
    return NextResponse.redirect(
      new URL("/ops?mcp_error=missing_code_or_state", req.url)
    );
  }

  try {
    await exchangeSwiggyCode(code, state);
    return NextResponse.redirect(new URL("/ops?mcp_connected=1", req.url));
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "token_exchange_failed";
    return NextResponse.redirect(
      new URL(`/ops?mcp_error=${encodeURIComponent(msg)}`, req.url)
    );
  }
}

