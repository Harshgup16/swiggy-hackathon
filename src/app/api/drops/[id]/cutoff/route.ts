import { NextRequest, NextResponse } from "next/server";
import { submitCutoffChoice, triggerDropCutoff } from "@/lib/store/db";
import type { CutoffChoice } from "@/lib/domain/types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      action?: "trigger" | "choose";
      orderId?: string;
      choice?: Exclude<CutoffChoice, "UNDECIDED">;
    };
    if (body.action === "choose" && body.orderId && body.choice) {
      const drop = submitCutoffChoice(id, body.orderId, body.choice);
      return NextResponse.json({ drop });
    }
    const drop = triggerDropCutoff(id);
    return NextResponse.json({ drop });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Cutoff operation failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

