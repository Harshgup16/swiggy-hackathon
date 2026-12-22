import { NextRequest, NextResponse } from "next/server";
import { searchLiveSwiggyKitchens } from "@/lib/mcp/adapter";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query")?.trim() || "biryani";
  const lat = Number(searchParams.get("lat") ?? process.env.CAMPUS_LAT ?? 26.9124);
  const lng = Number(searchParams.get("lng") ?? process.env.CAMPUS_LNG ?? 75.7873);
  const addressId = searchParams.get("addressId") || undefined;

  try {
    const kitchens = await searchLiveSwiggyKitchens({
      query,
      latitude: Number.isFinite(lat) ? lat : 26.9124,
      longitude: Number.isFinite(lng) ? lng : 75.7873,
      addressId,
    });
    return NextResponse.json({ source: "swiggy-mcp", query, kitchens });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Swiggy MCP restaurant search failed";
    return NextResponse.json(
      { source: "swiggy-mcp", error: msg, kitchens: [] },
      { status: 502 }
    );
  }
}

