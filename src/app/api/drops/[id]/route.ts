import { NextRequest, NextResponse } from "next/server";
import { getDropById, getState } from "@/lib/store/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const drop = getDropById(id);
  if (!drop) {
    return NextResponse.json({ error: "Drop not found" }, { status: 404 });
  }
  const state = getState();
  const kitchen = state.kitchens.find((k) => k.id === drop.kitchenId) ?? null;
  return NextResponse.json({ drop, kitchen, dataMode: state.dataMode });
}

