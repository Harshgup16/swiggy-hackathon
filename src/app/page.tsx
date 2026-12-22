"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Star,
  Clock,
  SlidersHorizontal,
  ArrowRight,
  Sparkles,
  Users,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { InspirationCarousel } from "@/components/InspirationCarousel";
import { FeeTierMeter } from "@/components/FeeTierMeter";
import { DemoControlDrawer } from "@/components/DemoControlDrawer";
import { useSquadState } from "@/lib/useSquadState";
import { INSPIRATION_CATEGORIES } from "@/lib/domain/seed";
import { getActiveJoinerCount, getCurrentDeliveryFee } from "@/lib/domain/pricing";
import type { Kitchen } from "@/lib/domain/types";

function formatCountdown(cutoffTs: number, now: number): string {
  const diff = Math.max(0, Math.floor((cutoffTs - now) / 1000));
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function DiscoverPage() {
  const { state, loading, demoAction } = useSquadState();
  const [selectedBlockId, setSelectedBlockId] = useState("block-a");
  const [searchQuery, setSearchQuery] = useState("");
  const [rating4Plus, setRating4Plus] = useState(false);
  const [freeTierOnly, setFreeTierOnly] = useState(false);
  const [openOnly, setOpenOnly] = useState(true);
  const [now, setNow] = useState(() => Date.now());
  const [mcpKitchens, setMcpKitchens] = useState<Kitchen[] | null>(null);
  const [mcpError, setMcpError] = useState<string | null>(null);
  const [mcpLoading, setMcpLoading] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!state || state.dataMode === "demo") {
      setMcpKitchens(null);
      setMcpError(null);
      return;
    }
    const block =
      state.blocks.find((b) => b.id === selectedBlockId) ?? state.blocks[0];
    const q = searchQuery.trim() || "biryani";
    setMcpLoading(true);
    setMcpError(null);
    fetch(
      `/api/mcp/restaurants?query=${encodeURIComponent(q)}&lat=${block.lat}&lng=${block.lng}`
    )
      .then((r) => r.json())
      .then((data: { kitchens?: Kitchen[]; error?: string }) => {
        if (data.error) {
          setMcpError(data.error);
          setMcpKitchens([]);
        } else {
          setMcpKitchens(data.kitchens ?? []);
        }
      })
      .catch((e: Error) => {
        setMcpError(e.message);
        setMcpKitchens([]);
      })
      .finally(() => setMcpLoading(false));
  }, [state?.dataMode, selectedBlockId, searchQuery, state?.blocks]);

  const blockDrops = useMemo(() => {
    if (!state) return [];
    return state.drops.filter((d) => d.hostelBlockId === selectedBlockId);
  }, [state, selectedBlockId]);

  const featuredDrop = blockDrops[0] ?? state?.drops[0];

  const displayedDrops = useMemo(() => {
    if (!state) return [];
    const q = searchQuery.trim().toLowerCase();
    return state.drops.filter((d) => {
      if (q) {
        const hay = `${d.kitchenName} ${d.kitchenCuisines.join(" ")} ${d.label} ${d.hostelBlockName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (rating4Plus && d.kitchenRating < 4.0) return false;
      if (freeTierOnly && getActiveJoinerCount(d.orders) < d.freeThreshold) {
        return false;
      }
      if (openOnly && d.status !== "OPEN" && d.status !== "CUTOFF_PENDING") {
        return false;
      }
      return true;
    });
  }, [state, searchQuery, rating4Plus, freeTierOnly, openOnly]);

  const activeBlock =
    state?.blocks.find((b) => b.id === selectedBlockId) ?? state?.blocks[0];

  return (
    <div className="min-h-screen bg-white">
      <AppHeader
        blocks={state?.blocks}
        selectedBlockId={selectedBlockId}
        onSelectBlock={setSelectedBlockId}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dataMode={state?.dataMode}
      />

      {/* Breadcrumb + Sticky Filter Chip Strip (Zomato Delivery pattern) */}
      <div className="bg-white border-b border-[#F2F2F2]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-4 pb-3">
          <p className="text-[12px] text-[#828282] mb-3">
            Home / Jaipur / {activeBlock?.campus ?? "Campus"} /{" "}
            <span className="text-[#1C1C1C] font-medium">
              {activeBlock?.name ?? "Block A — Malviya Wing"}
            </span>
          </p>
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => {
                setRating4Plus(false);
                setFreeTierOnly(false);
                setOpenOnly(false);
              }}
              className="chip-btn inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[8px] border border-[#CFCFCF] bg-white text-[13px] font-medium text-[#696969] hover:bg-[#F8F8F8] shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
            <button
              type="button"
              onClick={() => setOpenOnly((v) => !v)}
              className={`chip-btn h-[36px] px-3.5 rounded-[8px] border text-[13px] font-medium shrink-0 ${
                openOnly
                  ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                  : "bg-white border-[#CFCFCF] text-[#696969] hover:bg-[#F8F8F8]"
              }`}
            >
              Open Drops
            </button>
            <button
              type="button"
              onClick={() => setRating4Plus((v) => !v)}
              className={`chip-btn h-[36px] px-3.5 rounded-[8px] border text-[13px] font-medium shrink-0 ${
                rating4Plus
                  ? "bg-[#FC8019] border-[#FC8019] text-white"
                  : "bg-white border-[#CFCFCF] text-[#696969] hover:bg-[#F8F8F8]"
              }`}
            >
              Rating: 4.0+
            </button>
            <button
              type="button"
              onClick={() => setFreeTierOnly((v) => !v)}
              className={`chip-btn h-[36px] px-3.5 rounded-[8px] border text-[13px] font-medium shrink-0 ${
                freeTierOnly
                  ? "bg-[#267E3E] border-[#267E3E] text-white"
                  : "bg-white border-[#CFCFCF] text-[#696969] hover:bg-[#F8F8F8]"
              }`}
            >
              FREE Tier Unlocked
            </button>
            <span className="ml-auto hidden sm:inline-flex items-center gap-1.5 text-[12px] text-[#696969] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#267E3E]" />
              No group or host needed
            </span>
          </div>
        </div>
      </div>

      {/* Featured Squad Drop Hero Card (Slide 2: Discover the 10:30 PM drop for your block) */}
      {featuredDrop && (
        <section className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-7 pb-6">
          <div className="rounded-[20px] border border-[#E8E8E8] bg-white shadow-[0_6px_28px_rgba(28,28,28,0.06)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" /> Next Timed Drop
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#F4F4F5] text-[#1C1C1C] text-[12px] font-semibold tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#FC8019]" />
                    {featuredDrop.status === "OPEN"
                      ? `Cutoff in ${formatCountdown(featuredDrop.cutoffTimestamp, now)}`
                      : featuredDrop.status.replaceAll("_", " ")}
                  </span>
                  {featuredDrop.kitchenLateWarning && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" /> +{featuredDrop.kitchenLateMinutes}m prep delay
                    </span>
                  )}
                </div>
                <h1 className="text-[28px] sm:text-[34px] font-extrabold tracking-[-0.025em] leading-[1.1] text-[#1C1C1C]">
                  {featuredDrop.label} · {featuredDrop.hostelBlockName.split("—")[0].trim()}
                </h1>
                <p className="text-[14px] text-[#696969] mt-2">
                  Pick your own food from{" "}
                  <span className="font-semibold text-[#1C1C1C]">
                    {featuredDrop.kitchenName}
                  </span>
                  . Pay at most{" "}
                  <span className="font-semibold text-[#1C1C1C]">₹40 delivery</span>
                  —drops to ₹20 at {featuredDrop.midThreshold}, FREE at{" "}
                  {featuredDrop.freeThreshold}. Delivered together to{" "}
                  <span className="font-medium text-[#1C1C1C]">
                    {featuredDrop.gateName}
                  </span>
                  .
                </p>
              </div>

              <FeeTierMeter
                joinerCount={getActiveJoinerCount(featuredDrop.orders)}
                midThreshold={featuredDrop.midThreshold}
                freeThreshold={featuredDrop.freeThreshold}
                capacityCap={featuredDrop.capacityCap}
              />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/drops/${featuredDrop.id}`}
                  className="inline-flex items-center justify-center gap-2 h-[46px] px-6 rounded-[10px] bg-[#FC8019] hover:bg-[#e57214] text-white text-[14px] font-bold transition-colors shadow-[0_4px_14px_rgba(252,128,25,0.28)]"
                >
                  Join {featuredDrop.deliveryTimeLabel} Drop
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-[12px] text-[#696969]">
                  Under 4 joiners at cutoff? Keep at ₹40 or{" "}
                  <span className="font-semibold text-[#1C1C1C]">full refund</span>.
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full overflow-hidden">
              <img
                src={featuredDrop.kitchenImageUrl}
                alt={featuredDrop.kitchenName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded bg-[#256FEF] text-[11px] font-bold mb-1.5">
                    1 Batched Trip · Sealed Bags
                  </span>
                  <div className="text-[19px] font-bold leading-tight">
                    {featuredDrop.kitchenName}
                  </div>
                  <div className="text-[12px] text-white/85">
                    {featuredDrop.kitchenArea}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] bg-[#267E3E] text-white text-[13px] font-bold tabular-nums">
                  {featuredDrop.kitchenRating.toFixed(1)}
                  <Star className="w-3 h-3 fill-white text-white" />
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Zomato Delivery Circular Category Carousel */}
      <InspirationCarousel
        items={INSPIRATION_CATEGORIES}
        activeQuery={searchQuery}
        onSelect={setSearchQuery}
      />

      {/* Top Hostel Partner Kitchens (brand strip equivalent) */}
      {state && (
        <section className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-9 pb-3">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#1C1C1C] mb-5">
            Drop kitchens near your hostel
          </h2>
          <div className="flex items-center gap-7 overflow-x-auto no-scrollbar pb-2">
            {state.kitchens.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setSearchQuery(k.name.split(" ")[0])}
                className="group flex flex-col items-center shrink-0 w-[156px] text-center"
              >
                <div
                  className="carousel-item-img w-[108px] h-[108px] rounded-full border border-[#EFEFEF] flex flex-col items-center justify-center bg-white shadow-[0_2px_10px_rgba(28,28,28,0.06)]"
                >
                  <span
                    className="w-12 h-12 rounded-2xl text-white font-extrabold text-[17px] flex items-center justify-center"
                    style={{ backgroundColor: k.accentColor }}
                  >
                    {k.logoInitials}
                  </span>
                  <span className="text-[10px] font-semibold text-[#696969] mt-1.5 tabular-nums">
                    {k.distanceKm} km
                  </span>
                </div>
                <span className="mt-2.5 text-[14px] font-medium text-[#1C1C1C] leading-snug">
                  {k.name}
                </span>
                <span className="text-[12px] text-[#696969] tabular-nums">
                  {k.deliveryTimeRange}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3-Column Restaurant / Drop Card Grid (Zomato Delivery card geometry) */}
      <section className="max-w-[1100px] mx-auto px-4 sm:px-6 py-9">
        <div className="flex items-baseline justify-between mb-6">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#1C1C1C]">
              Active Squad Drops in {activeBlock?.campus ?? "Jaipur"}
            </h2>
            <p className="text-[13px] text-[#696969] mt-1">
              One kitchen per drop slot · separate sealed labelled bags · one gate trip
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[310px] rounded-[16px] bg-[#F4F4F5] animate-pulse"
              />
            ))}
          </div>
        ) : displayedDrops.length === 0 ? (
          <div className="rounded-[16px] border border-[#E8E8E8] bg-[#F8F8F8] p-10 text-center">
            <p className="text-[15px] font-semibold text-[#1C1C1C]">
              No drops match your filters
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setRating4Plus(false);
                setFreeTierOnly(false);
                setOpenOnly(false);
              }}
              className="mt-3 px-4 py-2 rounded-lg bg-[#FC8019] text-white text-[13px] font-semibold"
            >
              Show all drops
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedDrops.map((drop) => {
              const count = getActiveJoinerCount(drop.orders);
              const fee = getCurrentDeliveryFee(
                count,
                drop.midThreshold,
                drop.freeThreshold
              );
              return (
                <Link
                  key={drop.id}
                  href={`/drops/${drop.id}`}
                  className="delivery-card rounded-[16px] bg-white p-2.5 flex flex-col gap-3"
                >
                  <div className="relative h-[204px] w-full rounded-[14px] overflow-hidden bg-[#F4F4F5]">
                    <img
                      src={drop.kitchenImageUrl}
                      alt={drop.kitchenName}
                      className="delivery-card-img w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-2 py-0.5 rounded-[5px] bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wide shadow-sm">
                      {drop.label}
                    </span>
                    <span
                      className={`absolute bottom-3 left-0 px-2.5 py-1 rounded-r-[4px] text-white text-[12px] font-bold shadow-sm ${
                        fee === 0 ? "bg-[#267E3E]" : "bg-[#256FEF]"
                      }`}
                    >
                      {fee === 0
                        ? "FREE delivery unlocked"
                        : `Now ₹${fee} · FREE at ${drop.freeThreshold}`}
                    </span>
                  </div>

                  <div className="px-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[17px] font-semibold text-[#1C1C1C] leading-snug line-clamp-1">
                        {drop.kitchenName}
                      </h3>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] bg-[#267E3E] text-white text-[12px] font-bold shrink-0 tabular-nums">
                        {drop.kitchenRating.toFixed(1)}
                        <Star className="w-2.5 h-2.5 fill-white text-white" />
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[13px] text-[#696969]">
                      <span className="truncate">
                        {drop.kitchenCuisines.join(", ")}
                      </span>
                      <span className="shrink-0 font-medium text-[#1C1C1C] tabular-nums">
                        {drop.hostelBlockName.split("—")[0].trim()}
                      </span>
                    </div>

                    <div className="pt-2 mt-1 border-t border-[#F0F0F0] flex items-center justify-between text-[12px] text-[#696969] tabular-nums">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1C1C1C]">
                        <Users className="w-3.5 h-3.5 text-[#FC8019]" />
                        {count}/{drop.capacityCap} joined
                      </span>
                      <span>Cutoff {drop.cutoffTimeLabel}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Live Swiggy Food MCP Section (shown when mode is mcp-read) */}
      {state && state.dataMode !== "demo" && (
        <section className="max-w-[1100px] mx-auto px-4 sm:px-6 pb-12">
          <div className="rounded-[16px] border border-[#BDE4C7] bg-[#F6FCF8] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-[18px] font-bold text-[#1C1C1C]">
                  Live Swiggy Food MCP Results (`search_restaurants`)
                </h3>
                <p className="text-[12px] text-[#696969]">
                  Guest discovery at ({activeBlock?.lat}, {activeBlock?.lng}) via{" "}
                  <code className="text-[#1C1C1C]">POST https://mcp.swiggy.com/food</code>
                </p>
              </div>
              <Link
                href="/ops"
                className="text-[12px] font-semibold text-[#267E3E] hover:underline"
              >
                Manage OAuth / MCP →
              </Link>
            </div>

            {mcpLoading ? (
              <p className="text-[13px] text-[#696969]">Querying Swiggy Food MCP…</p>
            ) : mcpError ? (
              <div className="rounded-lg bg-white border border-[#F5C2C7] p-3 text-[13px] text-[#B42318]">
                Swiggy MCP call returned: <strong>{mcpError}</strong>. Pooling, cutoff,
                and demo checkout remain available in Simulated mode.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(mcpKitchens ?? []).map((k) => (
                  <div
                    key={k.id}
                    className="rounded-xl bg-white border border-[#E8E8E8] p-3 flex flex-col gap-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-[14px] text-[#1C1C1C] line-clamp-1">
                        {k.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#267E3E] text-white text-[11px] font-bold tabular-nums">
                        {k.avgRating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#696969] truncate">
                      {k.cuisines.join(", ")}
                    </p>
                    <div className="text-[11px] text-[#696969] flex justify-between tabular-nums">
                      <span>{k.distanceKm} km</span>
                      <span>{k.deliveryTimeRange}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer explaining Prototype vs Swiggy MCP boundary (Slide 5) */}
      <footer className="border-t border-[#EFEFEF] bg-[#F8F8F8] py-8 mt-6">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#696969]">
          <div>
            <strong className="text-[#1C1C1C]">Swiggy Squad · Food for Thought 2.0</strong>{" "}
            — Discover → Join + Cart → Pay → Countdown → Threshold → Batched Delivery.
          </div>
          <div>
            20 verified Food MCP tools wired for discovery/menu/cart. Pooling, refunds &amp; batching are simulated.
          </div>
        </div>
      </footer>

      {state && (
        <DemoControlDrawer
          drop={featuredDrop}
          dataMode={state.dataMode}
          onDemoAction={demoAction}
        />
      )}
    </div>
  );
}

