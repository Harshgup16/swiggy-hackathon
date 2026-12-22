import { NextRequest, NextResponse } from "next/server";
import { advanceDropStatus, toggleOrderSeal } from "@/lib/store/db";
import type { DropStatus } from "@/lib/domain/types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: DropStatus;
      sealAll?: boolean;
      handoverOrderId?: string;
      toggleSealOrderId?: string;
    };
    if (body.toggleSealOrderId) {
      const drop = toggleOrderSeal(id, body.toggleSealOrderId);
      return NextResponse.json({ drop });
    }
    if (!body.status) {
      return NextResponse.json({ error: "Missing status" }, { status: 400 });
    }
    const drop = advanceDropStatus(id, body.status, {
      sealAll: body.sealAll,
      handoverOrderId: body.handoverOrderId,
    });
    return NextResponse.json({ drop });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Status update failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

