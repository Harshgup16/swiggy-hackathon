import { NextRequest, NextResponse } from "next/server";
import { joinDrop } from "@/lib/store/db";
import type { CartSelectionItem } from "@/lib/domain/types";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      studentSessionId?: string;
      studentAlias?: string;
      roomLabel?: string;
      items?: CartSelectionItem[];
      paymentMethod?: "UPI" | "SwiggyPay" | "Cash";
    };
    const result = joinDrop({
      dropId: id,
      studentSessionId: body.studentSessionId,
      studentAlias: body.studentAlias ?? "You",
      roomLabel: body.roomLabel ?? "Rm 214",
      items: body.items ?? [],
      paymentMethod: body.paymentMethod ?? "UPI",
      isCurrentUser: false,
    });
    return NextResponse.json(result);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Failed to join drop";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

