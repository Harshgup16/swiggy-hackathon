"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Link2,
  LogOut,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { DemoControlDrawer } from "@/components/DemoControlDrawer";
import { useSquadState } from "@/lib/useSquadState";
import {
  computeLiveDropEconomics,
  computeSlide3Table,
} from "@/lib/domain/pricing";

const FOOD_TOOLS_20 = [
  "get_addresses",
  "create_address",
  "delete_address",
  "search_restaurants",
  "get_restaurant_menu",
  "search_menu",
  "update_food_cart",
  "get_food_cart",
  "flush_food_cart",
  "fetch_food_coupons",
  "apply_food_coupon",
  "get_payment_options",
  "check_payment_status",
  "confirm_order",
  "place_food_order",
  "get_food_orders",
  "get_food_order_details",
  "get_food_delivery_status",
  "track_food_order",
  "report_error",
];

export default function OpsPage() {
  const { state, demoAction } = useSquadState();
  const [mcpStatus, setMcpStatus] = useState<{
    authenticated: boolean;
    endpoint: string;
    expiresAt: number | null;
  } | null>(null);
  const [mcpMsg, setMcpMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/mcp/auth")
      .then((r) => r.json())
      .then(setMcpStatus)
      .catch(() => null);
  }, []);

  const primaryDrop = state?.drops[0];
  const table = state ? computeSlide3Table(state.assumptions) : null;
  const liveRow =
    state && primaryDrop
      ? computeLiveDropEconomics(primaryDrop, state.assumptions)
      : null;

  const pilot = state?.pilot;
  const subsidyPct = pilot
    ? Math.min(100, Math.round((pilot.subsidySpent / pilot.subsidyCeiling) * 100))
    : 0;
  const fillRate =
    pilot && pilot.dropsCompleted > 0
      ? Math.round((pilot.dropsReached4Plus / pilot.dropsCompleted) * 100)
      : 0;
  const onTimePct =
    pilot && pilot.dropsCompleted > 0
      ? Math.round((pilot.onTimeDeliveries / pilot.dropsCompleted) * 100)
      : 0;

  const startOAuth = async () => {
    setMcpMsg(null);
    try {
      const res = await fetch("/api/mcp/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start" }),
      });
      const data = (await res.json()) as {
        authorizeUrl?: string;
        error?: string;
      };
      if (!res.ok || !data.authorizeUrl) {
        throw new Error(data.error ?? "OAuth start failed");
      }
      window.location.href = data.authorizeUrl;
    } catch (e: unknown) {
      setMcpMsg(e instanceof Error ? e.message : "OAuth failed");
    }
  };

  const logoutMcp = async () => {
    await fetch("/api/mcp/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setMcpStatus((prev) =>
      prev ? { ...prev, authenticated: false, expiresAt: null } : null
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8]">
      <AppHeader dataMode={state?.dataMode} />

      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wider mb-2">
              <BarChart3 className="w-3.5 h-3.5" /> Swiggy Ops · Slides 3, 4 &amp; 5
            </span>
            <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#1C1C1C]">
              Unit Economics, Pilot Guardrails &amp; Live MCP
            </h1>
            <p className="text-[13px] text-[#696969]">
              Control slots, test the 6 vs 8 free-delivery threshold, and inspect exact contribution math.
            </p>
          </div>

          {state && (
            <div className="flex items-center gap-2 bg-white border border-[#E8E8E8] rounded-xl p-1.5">
              <span className="text-[11px] font-bold uppercase text-[#696969] px-2">
                Free Tier Test
              </span>
              {([6, 8] as const).map((tier) => (
                <button
                  key={tier}
                  onClick={() => demoAction({ type: "set_free_tier", freeTier: tier })}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-bold transition-colors ${
                    state.activeFreeTierTest === tier
                      ? "bg-[#FC8019] text-white"
                      : "text-[#696969] hover:bg-[#F4F4F5]"
                  }`}
                >
                  {tier} joiners
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Slide 3: Exact Unit Economics Table */}
        {table && (
          <section className="rounded-[18px] bg-white border border-[#E8E8E8] overflow-hidden shadow-sm">
            <div className="bg-[#FFD400] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#111111]">
                  Why Swiggy — Per Trip Unit Economics
                </h2>
                <p className="text-[12px] text-[#111111]/80">
                  Assumptions: ₹180 order value · 20% commission · ₹40 fee · rider ₹50 solo, ₹70 for 4, ₹80 for 6 (excl. payment, support, discounts).
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#111111] text-[#FFD400] text-[11px] font-bold">
                <TrendingUp className="w-3.5 h-3.5" /> Exact Slide 3 Math
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[14px] tabular-nums">
                <thead>
                  <tr className="bg-[#1C1C1C] text-[#FFD400] text-[12px] uppercase tracking-wider">
                    <th className="py-3 px-5 font-bold">Scenario</th>
                    <th className="py-3 px-5 font-bold">Commission</th>
                    <th className="py-3 px-5 font-bold">Fees</th>
                    <th className="py-3 px-5 font-bold">Rider cost</th>
                    <th className="py-3 px-5 font-bold">Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFEF]">
                  {[
                    table.fiveSolo,
                    table.dropOf4,
                    table.dropOf6Free,
                    table.sixSolo,
                    table.dropOf8Free,
                    ...(liveRow ? [liveRow] : []),
                  ].map((row) => {
                    const isLive = row.label.startsWith("Live drop");
                    return (
                      <tr
                        key={row.label}
                        className={isLive ? "bg-[#FFF3E8] font-bold" : "hover:bg-[#F8F8F8]"}
                      >
                        <td className="py-3 px-5 font-semibold text-[#1C1C1C]">
                          {row.label}
                        </td>
                        <td className="py-3 px-5">₹{row.commission}</td>
                        <td className="py-3 px-5">₹{row.fees}</td>
                        <td className="py-3 px-5">₹{row.riderCost}</td>
                        <td
                          className={`py-3 px-5 font-extrabold ${
                            row.contribution >= 136
                              ? "text-[#267E3E]"
                              : row.contribution < 0
                              ? "text-[#D93025]"
                              : "text-[#1C1C1C]"
                          }`}
                        >
                          ₹{row.contribution}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-3.5 bg-[#F8F8F8] border-t border-[#EFEFEF] text-[12px] text-[#4F4F4F]">
              <strong>The test:</strong> Free delivery pays off only if the drop adds orders —{" "}
              <span className="font-semibold text-[#1C1C1C]">
                6 in a drop (₹136) beats 5 solo (₹130), but not 6 solo (₹156).
              </span>
            </div>
          </section>
        )}

        {/* Slide 4: Pilot Metrics & Subsidy Ceiling */}
        {pilot && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-[18px] bg-white border border-[#E8E8E8] p-5 space-y-4">
              <h2 className="text-[18px] font-bold text-[#1C1C1C]">
                Pilot Subsidy Ceiling (Slide 4)
              </h2>
              <div className="flex items-end justify-between tabular-nums">
                <div>
                  <div className="text-[12px] text-[#696969]">Spent so far</div>
                  <div className="text-[32px] font-extrabold text-[#1C1C1C]">
                    ₹{pilot.subsidySpent.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="text-right text-[12px] text-[#696969]">
                  Ceiling <strong className="text-[#1C1C1C]">₹{pilot.subsidyCeiling.toLocaleString("en-IN")}</strong>
                  <div>(500 orders × ₹40)</div>
                </div>
              </div>
              <div className="h-3 rounded-full bg-[#EFEFEF] overflow-hidden">
                <div
                  className="h-full bg-[#FC8019] rounded-full transition-all duration-500"
                  style={{ width: `${subsidyPct}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-[#FFF3E8] border border-[#FC8019]">
                  <div className="font-bold text-[#1C1C1C]">Wks 1–2</div>
                  <div className="text-[#696969]">1 block, 60% reach 4</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F8] border border-[#EFEFEF]">
                  <div className="font-bold text-[#1C1C1C]">Wks 3–6</div>
                  <div className="text-[#696969]">3–5 blocks, 6 vs 8</div>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F8] border border-[#EFEFEF]">
                  <div className="font-bold text-[#1C1C1C]">Scale</div>
                  <div className="text-[#696969]">After subsidy falls</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: "Main: Incr. Margin / Drop", value: `₹${pilot.avgIncrementalContributionPerDrop}`, highlight: true },
                { label: "Fill Rate (4+ joiners)", value: `${fillRate}%` },
                { label: "On-time %", value: `${onTimePct}%` },
                { label: "Incremental Orders", value: String(pilot.incrementalOrders) },
                { label: "Repeat Joins", value: String(pilot.repeatJoins) },
                { label: "Refunded Orders", value: String(pilot.refundedOrders) },
              ].map((m) => (
                <div
                  key={m.label}
                  className={`rounded-[16px] p-4 border flex flex-col justify-between ${
                    m.highlight
                      ? "bg-[#111111] border-[#111111] text-white"
                      : "bg-white border-[#E8E8E8] text-[#1C1C1C]"
                  }`}
                >
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      m.highlight ? "text-[#FFD400]" : "text-[#696969]"
                    }`}
                  >
                    {m.label}
                  </div>
                  <div className="text-[28px] font-extrabold tabular-nums mt-3">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Slide 5: Verified Swiggy Food MCP Connector */}
        <section className="rounded-[18px] bg-white border border-[#E8E8E8] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-[19px] font-bold text-[#1C1C1C]">
                Swiggy Food MCP Integration (20 Verified Tools)
              </h2>
              <p className="text-[12px] text-[#696969] mt-0.5">
                Endpoint: <code>POST https://mcp.swiggy.com/food</code> · Streamable HTTP stateless JSON · OAuth 2.1 + PKCE + DCR
              </p>
            </div>
            <div className="flex items-center gap-2">
              {mcpStatus?.authenticated ? (
                <button
                  type="button"
                  onClick={logoutMcp}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E8E8E8] text-[12px] font-bold text-[#1C1C1C] hover:bg-[#F8F8F8]"
                >
                  <LogOut className="w-3.5 h-3.5" /> Disconnect Swiggy
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startOAuth}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FC8019] hover:bg-[#e57214] text-white text-[12px] font-bold"
                >
                  <Link2 className="w-3.5 h-3.5" /> Connect Swiggy (OAuth PKCE)
                </button>
              )}
            </div>
          </div>

          {mcpMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-semibold">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {mcpMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {FOOD_TOOLS_20.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F4F4F5] text-[11px] font-mono text-[#1C1C1C]"
              >
                <CheckCircle2 className="w-3 h-3 text-[#267E3E]" /> {t}
              </span>
            ))}
          </div>

          <div className="text-[12px] text-[#696969] bg-[#F8F8F8] rounded-xl p-3.5 border border-[#EFEFEF]">
            <strong className="text-[#1C1C1C]">Honest Capability Boundary (Slide 5):</strong>{" "}
            Discovery (<code>search_restaurants</code>, <code>get_restaurant_menu</code>, <code>search_menu</code>) and single-user cart (<code>update_food_cart</code>, <code>get_food_cart</code>) map directly to Swiggy Food MCP. Multi-user pooling, dynamic ₹40→₹20→FREE repricing, missed-threshold refunds, batched kitchen tickets, and gate handover require Swiggy backend work.
          </div>
        </section>
      </main>

      {state && (
        <DemoControlDrawer
          drop={primaryDrop}
          dataMode={state.dataMode}
          onDemoAction={demoAction}
        />
      )}
    </div>
  );
}

