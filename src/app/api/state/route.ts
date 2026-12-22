import { NextResponse } from "next/server";
import { getState } from "@/lib/store/db";

export async function GET() {
  return NextResponse.json(getState());
}

