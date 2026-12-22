import type { Kitchen, MenuItem } from "../domain/types.ts";
import { callFoodTool } from "./client.ts";

/**
 * Verified Swiggy Food MCP shapes (from /docs/reference/food/*.md).
 * Never invent parameters — pass only documented fields.
 */
interface McpRestaurant {
  id?: string;
  name: string;
  cuisines: string[];
  avgRating?: number;
  totalRatings?: string;
  costForTwo?: string;
  areaName?: string;
  distanceKm?: number;
  deliveryTimeMinutes?: number;
  deliveryTimeRange?: string;
  veg?: boolean;
  offer?: string;
  imageUrl?: string;
  availabilityStatus?: string;
}

interface McpSearchRestaurantsPayload {
  data?: {
    restaurants?: McpRestaurant[];
  };
  restaurants?: McpRestaurant[];
}

interface McpMenuItem {
  id: string;
  name: string;
  description?: string;
  price?: number;
  inStock?: number;
  isVeg?: boolean;
  isBestseller?: boolean;
  rating?: string;
  imageUrl?: string;
}

interface McpMenuCategory {
  title: string;
  items?: McpMenuItem[];
  subcategories?: Array<{ title: string; items?: McpMenuItem[] }>;
}

interface McpGetRestaurantMenuPayload {
  data?: {
    categories?: McpMenuCategory[];
  };
  categories?: McpMenuCategory[];
}

const DEFAULT_IMG =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80";

export async function searchLiveSwiggyKitchens(params: {
  query: string;
  latitude?: number;
  longitude?: number;
  addressId?: string;
}): Promise<Kitchen[]> {
  const args: Record<string, unknown> = { query: params.query };
  if (params.addressId) {
    args.addressId = params.addressId;
  } else if (
    typeof params.latitude === "number" &&
    typeof params.longitude === "number"
  ) {
    args.latitude = params.latitude;
    args.longitude = params.longitude;
  }

  const res = await callFoodTool<McpSearchRestaurantsPayload>(
    "search_restaurants",
    args,
    { allowGuest: true }
  );

  const rawList = res.data?.restaurants ?? res.restaurants ?? [];
  return rawList
    .filter((r) => Boolean(r.id) && r.availabilityStatus === "OPEN")
    .slice(0, 12)
    .map((r) => ({
      id: r.id!,
      name: r.name,
      cuisines: r.cuisines ?? [],
      avgRating: r.avgRating ?? 4.0,
      totalRatings: r.totalRatings ?? "New",
      costForTwo: r.costForTwo ?? "₹350 for two",
      areaName: r.areaName ?? "Jaipur",
      distanceKm: r.distanceKm ?? 2.0,
      deliveryTimeMinutes: r.deliveryTimeMinutes ?? 25,
      deliveryTimeRange: r.deliveryTimeRange ?? `${r.deliveryTimeMinutes ?? 25} min`,
      vegOnly: r.veg,
      offerTag: r.offer ?? "Live on Swiggy MCP",
      availabilityStatus: "OPEN",
      imageUrl: r.imageUrl ?? DEFAULT_IMG,
      accentColor: "#FC8019",
      logoInitials: r.name.slice(0, 2).toUpperCase(),
      menu: [],
      source: "swiggy-mcp",
    }));
}

export async function fetchLiveSwiggyMenu(params: {
  restaurantId: string;
  latitude?: number;
  longitude?: number;
  addressId?: string;
  page?: number;
}): Promise<MenuItem[]> {
  const args: Record<string, unknown> = {
    restaurantId: params.restaurantId,
    page: params.page ?? 1,
    pageSize: 8,
  };
  if (params.addressId) {
    args.addressId = params.addressId;
  } else if (
    typeof params.latitude === "number" &&
    typeof params.longitude === "number"
  ) {
    args.latitude = params.latitude;
    args.longitude = params.longitude;
  }

  const res = await callFoodTool<McpGetRestaurantMenuPayload>(
    "get_restaurant_menu",
    args,
    { allowGuest: true }
  );

  const categories = res.data?.categories ?? res.categories ?? [];
  const items: MenuItem[] = [];

  for (const cat of categories) {
    const flat = cat.items ?? [];
    const nested = (cat.subcategories ?? []).flatMap((s) => s.items ?? []);
    for (const m of [...flat, ...nested]) {
      items.push({
        id: m.id,
        name: m.name,
        category: cat.title,
        description: m.description ?? "",
        price: typeof m.price === "number" ? m.price : 150,
        isVeg: Boolean(m.isVeg),
        isBestseller: m.isBestseller,
        rating: m.rating ? Number(m.rating) || undefined : undefined,
        inStock: m.inStock !== 0,
        imageUrl: m.imageUrl ?? DEFAULT_IMG,
      });
    }
  }

  return items;
}

