import { NextRequest, NextResponse } from "next/server";
import { fetchLiveSwiggyMenu } from "@/lib/mcp/adapter";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const restaurantId = searchParams.get("restaurantId");
  if (!restaurantId) {
    return NextResponse.json({ error: "restaurantId is required" }, { status: 400 });
  }
  const lat = Number(searchParams.get("lat") ?? process.env.CAMPUS_LAT ?? 26.9124);
  const lng = Number(searchParams.get("lng") ?? process.env.CAMPUS_LNG ?? 75.7873);
  const addressId = searchParams.get("addressId") || undefined;
  const page = Number(searchParams.get("page") ?? 1);

  try {
    const items = await fetchLiveSwiggyMenu({
      restaurantId,
      latitude: Number.isFinite(lat) ? lat : 26.9124,
      longitude: Number.isFinite(lng) ? lng : 75.7873,
      addressId,
      page: Number.isFinite(page) ? page : 1,
    });
    return NextResponse.json({ source: "swiggy-mcp", restaurantId, items });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Swiggy MCP menu fetch failed";
    return NextResponse.json(
      { source: "swiggy-mcp", error: msg, items: [] },
      { status: 502 }
    );
  }
}

