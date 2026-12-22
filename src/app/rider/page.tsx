"use client";

import { useState } from "react";
import { Bike, MapPin, CheckCircle2, ShieldCheck, Navigation } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { DemoControlDrawer } from "@/components/DemoControlDrawer";
import { useSquadState } from "@/lib/useSquadState";
import { estimateRiderCostForCount } from "@/lib/domain/pricing";

export default function RiderPage() {
  const { state, demoAction } = useSquadState();
  const [selectedDropId, setSelectedDropId] = useState("drop-block-a-1030");
  const [busy, setBusy] = useState(false);

  const drop =
    state?.drops.find((d) => d.id === selectedDropId) ?? state?.drops[0];
  const activeOrders =
    drop?.orders.filter((o) => o.paymentStatus !== "REFUNDED") ?? [];
  const allHandedOver =
    activeOrders.length > 0 && activeOrders.every((o) => o.handedOver);
  const riderPay = state
    ? estimateRiderCostForCount(activeOrders.length, state.assumptions)
    : 70;
  const soloEquiv = activeOrders.length * 50;

  const updateStatus = async (
    status: "OUT_FOR_DELIVERY" | "AT_GATE" | "COMPLETED",
    handoverOrderId?: string
  ) => {
    if (!drop) return;
    setBusy(true);
    try {
      await fetch(`/api/drops/${drop.id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, handoverOrderId }),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F8]">
      <AppHeader dataMode={state?.dataMode} />

      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wider mb-2">
              <Bike className="w-3.5 h-3.5" /> Rider Gate-Handover App
            </span>
            <h1 className="text-[28px] font-extrabold tracking-[-0.02em] text-[#1C1C1C]">
              One Hostel Gate. Zero Room-Hunting.
            </h1>
            <p className="text-[13px] text-[#696969]">
              Single pickup, single gate pin, verify each student&apos;s bag code and hand over sealed bags together.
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
            {/* Route & Payout Summary */}
            <section className="lg:col-span-5 rounded-[18px] bg-[#111111] text-white p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase">
                  {drop.status.replaceAll("_", " ")}
                </span>
                <span className="text-[12px] text-neutral-300 tabular-nums">
                  {activeOrders.length} sealed bags
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#FC8019] flex items-center justify-center shrink-0 mt-0.5">
                    <Navigation className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-neutral-400">
                      Pickup (1 stop)
                    </div>
                    <div className="font-bold text-[15px]">{drop.kitchenName}</div>
                    <div className="text-[12px] text-neutral-300">{drop.kitchenArea}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#267E3E] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-neutral-400">
                      Drop-off (1 gate handover)
                    </div>
                    <div className="font-bold text-[15px]">{drop.gateName}</div>
                    <div className="text-[12px] text-neutral-300">{drop.hostelBlockName}</div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white/10 p-4 flex items-center justify-between tabular-nums">
                <div>
                  <div className="text-[11px] uppercase text-neutral-300">
                    Batch Rider Payout
                  </div>
                  <div className="text-[28px] font-extrabold text-[#FFD400]">
                    ₹{riderPay}
                  </div>
                </div>
                <div className="text-right text-[12px] text-neutral-300">
                  <div>vs ₹{soloEquiv} solo trips</div>
                  <div className="text-[#7FE29E] font-bold">
                    Saves ₹{Math.max(0, soloEquiv - riderPay)}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {drop.status === "READY_FOR_PICKUP" && (
                  <button
                    disabled={busy}
                    onClick={() => updateStatus("OUT_FOR_DELIVERY")}
                    className="w-full py-3 rounded-xl bg-[#FC8019] hover:bg-[#e57214] text-white font-bold text-[14px]"
                  >
                    Picked Up Sealed Batch → Depart
                  </button>
                )}
                {drop.status === "OUT_FOR_DELIVERY" && (
                  <button
                    disabled={busy}
                    onClick={() => updateStatus("AT_GATE")}
                    className="w-full py-3 rounded-xl bg-[#267E3E] hover:bg-[#1e6631] text-white font-bold text-[14px]"
                  >
                    Arrived at {drop.gateName}
                  </button>
                )}
                {drop.status === "AT_GATE" && (
                  <button
                    disabled={busy || !allHandedOver}
                    onClick={() => updateStatus("COMPLETED")}
                    className="w-full py-3 rounded-xl bg-[#FFD400] text-[#111111] disabled:bg-neutral-600 disabled:text-neutral-300 font-extrabold text-[14px]"
                  >
                    {allHandedOver
                      ? "Complete Drop Trip"
                      : "Verify All Bags First"}
                  </button>
                )}
                {drop.status === "COMPLETED" && (
                  <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-[#267E3E]/25 text-[#7FE29E] font-bold text-[13px]">
                    <CheckCircle2 className="w-4 h-4" /> Drop Completed at Gate
                  </div>
                )}
                {["OPEN", "LOCKED_FOR_PREP", "PREPARING", "CUTOFF_PENDING"].includes(
                  drop.status
                ) && (
                  <div className="text-center text-[12px] text-neutral-300 bg-white/5 rounded-xl p-3">
                    Waiting for kitchen to mark batch <strong>READY FOR PICKUP</strong>. (Use Kitchen tab or Demo Controls.)
                  </div>
                )}
              </div>
            </section>

            {/* Bag Verification Checklist */}
            <section className="lg:col-span-7 rounded-[18px] bg-white border border-[#E8E8E8] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-[#1C1C1C] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#267E3E]" />
                  Bag Code Handover Checklist
                </h2>
                <span className="text-[12px] font-semibold text-[#696969] tabular-nums">
                  {activeOrders.filter((o) => o.handedOver).length} / {activeOrders.length} handed over
                </span>
              </div>

              <div className="space-y-3">
                {activeOrders.map((o) => (
                  <div
                    key={o.id}
                    className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      o.handedOver
                        ? "bg-[#F6FCF8] border-[#267E3E]"
                        : "bg-white border-[#E8E8E8]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[18px] font-extrabold text-[#1C1C1C]">
                          {o.bagCode}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F4F4F5] text-[#696969]">
                          PIN: {o.pickupPin}
                        </span>
                        {o.bagSealed && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#EAF7EE] text-[#1E6B35]">
                            Sealed
                          </span>
                        )}
                      </div>
                      <div className="text-[12px] text-[#696969] mt-1">
                        {o.studentAlias} ({o.roomLabel}) ·{" "}
                        {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                      </div>
                    </div>

                    {o.handedOver ? (
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#267E3E] shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Handed Over
                      </span>
                    ) : (
                      <button
                        disabled={busy || drop.status !== "AT_GATE"}
                        onClick={() => updateStatus("AT_GATE", o.id)}
                        className="px-4 py-2 rounded-lg bg-[#1C1C1C] disabled:bg-[#E8E8E8] disabled:text-[#9C9C9C] text-white text-[12px] font-bold shrink-0"
                      >
                        Verify &amp; Hand Over
                      </button>
                    )}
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

