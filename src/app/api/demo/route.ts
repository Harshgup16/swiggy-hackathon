import { NextRequest, NextResponse } from "next/server";
import { runDemoAction } from "@/lib/store/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const state = runDemoAction(body);
    return NextResponse.json({ state });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Demo action failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

