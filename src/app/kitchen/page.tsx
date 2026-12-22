"use client";

import { useState } from "react";
import { ChefHat, CheckSquare, Square, Printer, AlertTriangle, Package } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { DemoControlDrawer } from "@/components/DemoControlDrawer";
import { useSquadState } from "@/lib/useSquadState";

export default function KitchenPage() {
  const { state, demoAction } = useSquadState();
  const [selectedDropId, setSelectedDropId] = useState("drop-block-a-1030");
  const [busy, setBusy] = useState(false);

  const drop =
    state?.drops.find((d) => d.id === selectedDropId) ?? state?.drops[0];

  const activeOrders =
    drop?.orders.filter((o) => o.paymentStatus !== "REFUNDED") ?? [];

  const aggregateMap = new Map<string, number>();
  for (const o of activeOrders) {
    for (const item of o.items) {
      aggregateMap.set(item.name, (aggregateMap.get(item.name) ?? 0) + item.quantity);
    }
  }
  const aggregates = Array.from(aggregateMap.entries());

  const updateStatus = async (
    status: "PREPARING" | "READY_FOR_PICKUP",
    sealAll = false
  ) => {
    if (!drop) return;
    setBusy(true);
    try {
      await fetch(`/api/drops/${drop.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, sealAll }),
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleSeal = async (orderId: string) => {
    if (!drop) return;
    await fetch(`/api/drops/${drop.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggleSealOrderId: orderId }),
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8]">
      <AppHeader dataMode={state?.dataMode} />

      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wider mb-2">
              <ChefHat className="w-3.5 h-3.5" /> Restaurant Partner Console
            </span>
            <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#1C1C1C]">
              One Batched Ticket. Sealed Labelled Bags.
            </h1>
            <p className="text-[13px] text-[#696969]">
              Instead of {activeOrders.length} disjoint late-night tickets, prep one consolidated batch and label each bag by code.
            </p>
          </div>

          <div className="flex gap-2">
            {state?.drops.map((d) => (
              <button
                key={d.id}
                onClick={() => setSelectedDropId(d.id)}
                className={`chip-btn px-3 py-2 rounded-lg text-[12px] font-semibold border whitespace-nowrap ${
                  drop?.id === d.id
                    ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                    : "bg-white border-[#E8E8E8] text-[#696969]"
                }`}
              >
                {d.hostelBlockName.split("—")[0].trim()} · {d.deliveryTimeLabel}
              </button>
            ))}
          </div>
        </div>

        {drop && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Batched Prep Ticket */}
            <section className="lg:col-span-5 rounded-[18px] bg-white border border-[#E8E8E8] p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#EFEFEF]">
                <div>
                  <div className="text-[11px] uppercase font-bold text-[#696969] tracking-wider">
                    Batch Ticket
                  </div>
                  <div className="text-[20px] font-extrabold text-[#1C1C1C]">
                    {drop.kitchenName}
                  </div>
                  <div className="text-[12px] text-[#696969]">
                    {drop.label} · {drop.gateName}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#F4F4F5] text-[11px] font-bold">
                  {drop.status.replaceAll("_", " ")}
                </span>
              </div>

              {drop.kitchenLateWarning && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEF2F2] border border-[#F5C2C7] text-[12px] font-semibold text-[#B91C1C]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Prep delay warning active (+{drop.kitchenLateMinutes} min). Students notified.
                </div>
              )}

              <div>
                <div className="flex justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                  <span>Capacity utilization</span>
                  <span>
                    {activeOrders.length} / {drop.capacityCap} max orders
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EFEFEF] overflow-hidden">
                  <div
                    className="h-full bg-[#FC8019] rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (activeOrders.length / drop.capacityCap) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#696969]">
                  Consolidated Prep Counts
                </div>
                {aggregates.length === 0 ? (
                  <p className="text-[13px] text-[#9C9C9C]">No active orders in batch.</p>
                ) : (
                  aggregates.map(([name, qty]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-[#F8F8F8] text-[13px]"
                    >
                      <span className="font-semibold text-[#1C1C1C]">{name}</span>
                      <span className="px-2 py-0.5 rounded bg-[#1C1C1C] text-white font-bold tabular-nums">
                        {qty}×
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 space-y-2">
                {drop.status === "OPEN" && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      fetch(`/api/drops/${drop.id}/cutoff`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "trigger" }),
                      })
                    }
                    className="w-full py-2.5 rounded-xl bg-[#1C1C1C] text-white text-[13px] font-bold"
                  >
                    Close Cutoff &amp; Lock Batch
                  </button>
                )}
                {drop.status === "LOCKED_FOR_PREP" && (
                  <button
                    disabled={busy}
                    onClick={() => updateStatus("PREPARING")}
                    className="w-full py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e57214] text-white text-[13px] font-bold"
                  >
                    Accept Batch &amp; Start Prep
                  </button>
                )}
                {drop.status === "PREPARING" && (
                  <button
                    disabled={busy}
                    onClick={() => updateStatus("READY_FOR_PICKUP", true)}
                    className="w-full py-2.5 rounded-xl bg-[#267E3E] hover:bg-[#1e6631] text-white text-[13px] font-bold"
                  >
                    Seal All Bags &amp; Mark Ready for Rider
                  </button>
                )}
              </div>
            </section>

            {/* Bag Label Stickers */}
            <section className="lg:col-span-7 rounded-[18px] bg-white border border-[#E8E8E8] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#1C1C1C] flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#FC8019]" />
                  Bag Labels &amp; Seal Checklist ({activeOrders.length})
                </h2>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E8E8E8] text-[12px] font-semibold text-[#696969] hover:bg-[#F8F8F8]"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Labels
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeOrders.map((o) => (
                  <div
                    key={o.id}
                    className={`rounded-xl border-2 border-dashed p-4 transition-colors ${
                      o.bagSealed
                        ? "border-[#267E3E] bg-[#F6FCF8]"
                        : "border-[#CFCFCF] bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[20px] font-extrabold text-[#1C1C1C] tracking-wider">
                        {o.bagCode}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#FFD400] text-[#111111] text-[10px] font-extrabold uppercase">
                        {drop.hostelBlockName.split("—")[0].trim()}
                      </span>
                    </div>
                    <div className="text-[12px] text-[#696969] mb-2">
                      {o.studentAlias} ({o.roomLabel}) · PIN {o.pickupPin}
                    </div>
                    <ul className="text-[12px] text-[#1C1C1C] font-medium space-y-0.5 mb-3">
                      {o.items.map((item) => (
                        <li key={item.menuItemId}>
                          {item.quantity}× {item.name}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => toggleSeal(o.id)}
                      className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-[12px] font-bold transition-colors ${
                        o.bagSealed
                          ? "bg-[#267E3E] text-white"
                          : "bg-[#F4F4F5] text-[#1C1C1C] hover:bg-[#EAEAEB]"
                      }`}
                    >
                      {o.bagSealed ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                      {o.bagSealed ? "Tamper-Sealed" : "Mark Bag Sealed"}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {state && (
        <DemoControlDrawer
          drop={drop}
          dataMode={state.dataMode}
          onDemoAction={demoAction}
        />
      )}
    </div>
  );
}

