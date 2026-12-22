"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Plus,
  Minus,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
  QrCode,
  Wallet,
  Banknote,
  RotateCcw,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { FeeTierMeter } from "@/components/FeeTierMeter";
import { DemoControlDrawer } from "@/components/DemoControlDrawer";
import { useSquadState } from "@/lib/useSquadState";
import {
  BUILDERS_CLUB_CART_CAP,
  TAX_RATE,
  getActiveJoinerCount,
  getCurrentDeliveryFee,
} from "@/lib/domain/pricing";
import type { CartSelectionItem, MenuItem } from "@/lib/domain/types";

const STEP_LABELS = [
  { key: "LOCKED_FOR_PREP", label: "Cutoff Locked" },
  { key: "PREPARING", label: "1 Batch Ticket" },
  { key: "READY_FOR_PICKUP", label: "Bags Sealed" },
  { key: "OUT_FOR_DELIVERY", label: "Rider En Route" },
  { key: "AT_GATE", label: "At Hostel Gate" },
  { key: "COMPLETED", label: "Handed Over" },
];

export default function DropDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state, loading, demoAction } = useSquadState();
  const [cart, setCart] = useState<CartSelectionItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "SwiggyPay" | "Cash">("UPI");
  const [alias, setAlias] = useState("You");
  const [room, setRoom] = useState("Rm 214");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [studentSessionId, setStudentSessionId] = useState<string>("");

  useEffect(() => {
    const key = "swiggy_squad_student_id";
    let sid = window.localStorage.getItem(key);
    if (!sid) {
      sid = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(key, sid);
    }
    setStudentSessionId(sid);
  }, []);

  const switchToNewStudent = () => {
    const key = "swiggy_squad_student_id";
    const sid = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(key, sid);
    setStudentSessionId(sid);
    setCart([]);
    setAlias("");
    setRoom("");
    setFeedback(null);
  };

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const drop = state?.drops.find((d) => d.id === id);
  const kitchen = state?.kitchens.find((k) => k.id === drop?.kitchenId);

  // Auto-trigger cutoff settlement the moment the countdown hits 00:00
  const autoCutoffKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!drop || drop.status !== "OPEN") return;
    if (drop.cutoffTimestamp > now) return;
    const key = `${drop.id}:${drop.cutoffTimestamp}`;
    if (autoCutoffKeyRef.current === key) return;
    autoCutoffKeyRef.current = key;
    fetch(`/api/drops/${drop.id}/cutoff`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "trigger" }),
    }).catch(() => {
      autoCutoffKeyRef.current = null;
    });
  }, [drop, now]);

  const myOrder = useMemo(
    () =>
      studentSessionId
        ? drop?.orders.find((o) => o.studentSessionId === studentSessionId) ?? null
        : null,
    [drop, studentSessionId]
  );

  const activeCount = drop ? getActiveJoinerCount(drop.orders) : 0;
  const currentTierFee = drop
    ? getCurrentDeliveryFee(activeCount, drop.midThreshold, drop.freeThreshold)
    : 40;

  const itemTotal = cart.reduce((s, c) => s + c.lineTotal, 0);
  const taxes = Math.round(itemTotal * TAX_RATE);
  const maxPayable = itemTotal + taxes + 40;
  const overCap = maxPayable > BUILDERS_CLUB_CART_CAP;

  const addItem = (item: MenuItem) => {
    setFeedback(null);
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.menuItemId === item.id);
      if (idx !== -1) {
        const next = [...prev];
        const updatedQty = next[idx].quantity + 1;
        next[idx] = {
          ...next[idx],
          quantity: updatedQty,
          lineTotal: updatedQty * next[idx].unitPrice,
        };
        return next;
      }
      return [
        ...prev,
        {
          menuItemId: item.id,
          name: item.name,
          quantity: 1,
          unitPrice: item.price,
          isVeg: item.isVeg,
          lineTotal: item.price,
        },
      ];
    });
  };

  const decItem = (menuItemId: string) => {
    setCart((prev) =>
      prev
        .map((p) =>
          p.menuItemId === menuItemId
            ? {
                ...p,
                quantity: p.quantity - 1,
                lineTotal: (p.quantity - 1) * p.unitPrice,
              }
            : p
        )
        .filter((p) => p.quantity > 0)
    );
  };

  const getQty = (menuItemId: string) =>
    cart.find((c) => c.menuItemId === menuItemId)?.quantity ?? 0;

  const handleJoin = async () => {
    if (!drop || cart.length === 0 || overCap) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/drops/${drop.id}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentSessionId,
          studentAlias: alias,
          roomLabel: room,
          items: cart,
          paymentMethod,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not join drop");
      setCart([]);
      setFeedback("Joined! Your max ₹40 escrow is authorized and Bag Code assigned.");
    } catch (e: unknown) {
      setFeedback(e instanceof Error ? e.message : "Join failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCutoffChoice = async (
    orderId: string,
    choice: "KEEP_AT_40" | "REFUND"
  ) => {
    if (!drop) return;
    setSubmitting(true);
    try {
      await fetch(`/api/drops/${drop.id}/cutoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "choose", orderId, choice }),
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <AppHeader dataMode={state?.dataMode} />
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-12 text-[#696969]">
          Loading drop slot…
        </div>
      </div>
    );
  }

  if (!drop || !kitchen) {
    return (
      <div className="min-h-screen bg-white">
        <AppHeader dataMode={state?.dataMode} />
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-12">
          <p className="font-semibold">Drop not found.</p>
          <Link href="/" className="text-[#FC8019] font-semibold mt-2 inline-block">
            ← Back to drops
          </Link>
        </div>
      </div>
    );
  }

  const diffSec = Math.max(0, Math.floor((drop.cutoffTimestamp - now) / 1000));
  const countdown = `${String(Math.floor(diffSec / 60)).padStart(2, "0")}:${String(
    diffSec % 60
  ).padStart(2, "0")}`;

  const categories = Array.from(new Set(kitchen.menu.map((m) => m.category)));
  const currentStepIdx = STEP_LABELS.findIndex((s) => s.key === drop.status);

  return (
    <div className="min-h-screen bg-[#F8F8F8]">
      <AppHeader dataMode={state?.dataMode} />

      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#696969] hover:text-[#1C1C1C]"
        >
          <ArrowLeft className="w-4 h-4" /> All Jaipur Hostel Drops
        </Link>

        {/* Drop Header Card */}
        <section className="rounded-[20px] bg-white border border-[#E8E8E8] p-5 sm:p-6 shadow-[0_2px_14px_rgba(28,28,28,0.05)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-[5px] bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase tracking-wider">
                  {drop.label}
                </span>
                <span className="px-2.5 py-0.5 rounded-[5px] bg-[#F4F4F5] text-[#1C1C1C] text-[12px] font-semibold tabular-nums inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#FC8019]" />
                  {drop.status === "OPEN"
                    ? diffSec === 0
                      ? "Settling cutoff…"
                      : `Cutoff in ${countdown}`
                    : drop.status.replaceAll("_", " ")}
                </span>
                {drop.kitchenLateWarning && (
                  <span className="px-2.5 py-0.5 rounded-[5px] bg-[#FEF2F2] text-[#B91C1C] text-[12px] font-semibold inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Kitchen running +{drop.kitchenLateMinutes}m late
                  </span>
                )}
              </div>
              <h1 className="text-[26px] sm:text-[30px] font-extrabold tracking-[-0.02em] text-[#1C1C1C]">
                {drop.kitchenName}
              </h1>
              <p className="text-[13px] text-[#696969]">
                {drop.hostelBlockName} · Gate handover at{" "}
                <strong className="text-[#1C1C1C]">{drop.gateName}</strong> ·{" "}
                {kitchen.distanceKm} km away
              </p>
            </div>
            <div className="text-left md:text-right">
              <div className="text-[11px] uppercase font-semibold tracking-wider text-[#696969]">
                Current tier fee
              </div>
              <div
                className={`text-[30px] font-extrabold tabular-nums leading-tight ${
                  currentTierFee === 0 ? "text-[#267E3E]" : "text-[#1C1C1C]"
                }`}
              >
                {currentTierFee === 0 ? "FREE" : `₹${currentTierFee}`}
              </div>
            </div>
          </div>

          <FeeTierMeter
            joinerCount={activeCount}
            midThreshold={drop.midThreshold}
            freeThreshold={drop.freeThreshold}
            capacityCap={drop.capacityCap}
          />
        </section>

        {/* MISSED THRESHOLD (<4) DECISION BANNER — Slide 2 & Slide 5 requirement */}
        {drop.status === "CUTOFF_PENDING" && (
          <section className="rounded-[18px] border-2 border-[#D93025] bg-[#FEF2F2] p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#D93025] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-[18px] font-extrabold text-[#1C1C1C]">
                  Missed threshold: only {activeCount} neighbours joined (target{" "}
                  {drop.midThreshold})
                </h2>
                <p className="text-[13px] text-[#4F4F4F] mt-1">
                  To protect your trust, nothing is locked without consent. Each
                  joiner chooses to keep their order at ₹40 delivery or take a{" "}
                  <strong>full refund</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {drop.orders.map((o) => (
                <div
                  key={o.id}
                  className="bg-white rounded-xl border border-[#F5C2C7] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[13px] text-[#1C1C1C]">
                      {o.studentAlias} · {o.roomLabel}
                    </span>
                    <span className="text-[11px] font-mono bg-[#F4F4F5] px-1.5 py-0.5 rounded">
                      {o.bagCode}
                    </span>
                  </div>
                  <div className="text-[12px] text-[#696969] tabular-nums">
                    Total authorized: ₹{o.itemTotal + o.taxes + o.maxDeliveryFee}
                  </div>
                  {o.choiceAtCutoff === "UNDECIDED" ? (
                    <div className="flex gap-2">
                      <button
                        disabled={submitting}
                        onClick={() => handleCutoffChoice(o.id, "KEEP_AT_40")}
                        className="flex-1 py-2 rounded-lg bg-[#1C1C1C] text-white text-[12px] font-bold hover:bg-neutral-800"
                      >
                        Keep at ₹40
                      </button>
                      <button
                        disabled={submitting}
                        onClick={() => handleCutoffChoice(o.id, "REFUND")}
                        className="flex-1 py-2 rounded-lg border border-[#D93025] text-[#D93025] text-[12px] font-bold hover:bg-[#FEECEC]"
                      >
                        Full refund
                      </button>
                    </div>
                  ) : o.paymentStatus === "REFUNDED" ? (
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#D93025]">
                      <RotateCcw className="w-3.5 h-3.5" /> Refunded ₹{o.refundAmount}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#267E3E]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Kept at ₹40
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Cancelled Low Fill Banner */}
        {drop.status === "CANCELLED_LOW_FILL" && (
          <section className="rounded-[16px] border border-[#E8E8E8] bg-white p-6 text-center space-y-2">
            <h2 className="text-[19px] font-bold text-[#1C1C1C]">
              Drop cancelled — full refunds issued
            </h2>
            <p className="text-[13px] text-[#696969]">
              Every neighbour chose a refund after missing the {drop.midThreshold}-joiner threshold. Use Demo Controls to reset and try another path.
            </p>
          </section>
        )}

        {/* Batched Delivery Status Timeline (after cutoff locked) */}
        {currentStepIdx >= 0 && (
          <section className="rounded-[18px] bg-white border border-[#E8E8E8] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="text-[18px] font-bold text-[#1C1C1C] flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-[#267E3E]" />
                Batched Delivery Timeline
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-[#EAF7EE] text-[#1E6B35] text-[12px] font-bold">
                Final fee: {currentTierFee === 0 ? "FREE (₹40 refunded)" : `₹${currentTierFee}`}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              {STEP_LABELS.map((step, i) => {
                const done = i <= currentStepIdx;
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl p-3 border text-center transition-colors ${
                      done
                        ? "bg-[#FFF3E8] border-[#FC8019] text-[#1C1C1C]"
                        : "bg-[#F8F8F8] border-[#EFEFEF] text-[#9C9C9C]"
                    }`}
                  >
                    <div className="text-[11px] font-bold tabular-nums mb-0.5">
                      0{i + 1}
                    </div>
                    <div className="text-[12px] font-semibold leading-tight">
                      {step.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Main 2-Column Area: Menu + Cart/Joined Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Drop Kitchen Menu */}
          <div className="lg:col-span-7 space-y-5">
            {categories.map((cat) => (
              <div
                key={cat}
                className="rounded-[16px] bg-white border border-[#E8E8E8] p-5"
              >
                <h2 className="text-[19px] font-bold text-[#1C1C1C] mb-4">
                  {cat}
                </h2>
                <div className="divide-y divide-[#F2F2F2]">
                  {kitchen.menu
                    .filter((m) => m.category === cat)
                    .map((item) => {
                      const qty = getQty(item.id);
                      return (
                        <div
                          key={item.id}
                          className="py-4 first:pt-0 last:pb-0 flex items-start gap-4"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={`w-3.5 h-3.5 rounded-[3px] border-2 flex items-center justify-center ${
                                  item.isVeg
                                    ? "border-[#267E3E]"
                                    : "border-[#D93025]"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    item.isVeg ? "bg-[#267E3E]" : "bg-[#D93025]"
                                  }`}
                                />
                              </span>
                              {item.isBestseller && (
                                <span className="text-[11px] font-bold text-[#FC8019]">
                                  Bestseller
                                </span>
                              )}
                            </div>
                            <h3 className="text-[15px] font-bold text-[#1C1C1C]">
                              {item.name}
                            </h3>
                            <p className="text-[14px] font-semibold text-[#1C1C1C] mt-0.5 tabular-nums">
                              ₹{item.price}
                            </p>
                            <p className="text-[12px] text-[#696969] mt-1 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="relative w-[104px] shrink-0">
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-[104px] h-[88px] rounded-[12px] object-cover border border-[#EFEFEF]"
                            />
                            {drop.status === "OPEN" && !myOrder && (
                              <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2">
                                {qty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => addItem(item)}
                                    className="chip-btn px-4 py-1 rounded-[7px] bg-white border border-[#CFCFCF] text-[#267E3E] text-[12px] font-extrabold shadow-sm hover:bg-[#EAF7EE]"
                                  >
                                    ADD
                                  </button>
                                ) : (
                                  <div className="flex items-center gap-2 px-2 py-1 rounded-[7px] bg-[#267E3E] text-white text-[12px] font-bold shadow-sm">
                                    <button
                                      type="button"
                                      onClick={() => decItem(item.id)}
                                      aria-label="Decrease quantity"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="tabular-nums">{qty}</span>
                                    <button
                                      type="button"
                                      onClick={() => addItem(item)}
                                      aria-label="Increase quantity"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Individual Bag / Bag Code / Anonymized Hostel Joiners */}
          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-[146px]">
            {/* Bag Code Card when user has joined */}
            {myOrder ? (
              <div className="rounded-[18px] bg-[#111111] text-white p-5 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-[#FFD400] text-[#111111] text-[11px] font-extrabold uppercase">
                    Your Bag Confirmed
                  </span>
                  <span className="text-[12px] text-neutral-300">
                    PIN: {myOrder.pickupPin}
                  </span>
                </div>
                <div className="text-[32px] font-extrabold tracking-wider font-mono text-[#FFD400]">
                  {myOrder.bagCode}
                </div>
                <p className="text-[12px] text-neutral-300">
                  Show this code at <strong>{drop.gateName}</strong>. Sealed bag handed over by rider.
                </p>
                <div className="border-t border-white/15 pt-3 text-[12px] space-y-1.5 tabular-nums">
                  {(() => {
                    const isSettled = drop.status !== "OPEN" && drop.status !== "CUTOFF_PENDING";
                    const itemsPlusTax = myOrder.itemTotal + myOrder.taxes;
                    const maxHeld = itemsPlusTax + myOrder.maxDeliveryFee;
                    const feeToShow = isSettled ? myOrder.finalDeliveryFee : currentTierFee;
                    const estOrActualRefund = isSettled
                      ? myOrder.refundAmount
                      : Math.max(0, myOrder.maxDeliveryFee - currentTierFee);
                    const finalTotal =
                      myOrder.paymentStatus === "REFUNDED"
                        ? 0
                        : itemsPlusTax + feeToShow;

                    return (
                      <>
                        <div className="flex justify-between">
                          <span className="text-neutral-300">Items + GST</span>
                          <span>₹{itemsPlusTax}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-300">
                            {isSettled ? "Final delivery fee" : "Escrow held (max fee)"}
                          </span>
                          <span>
                            {isSettled
                              ? feeToShow === 0
                                ? "FREE (₹0)"
                                : `₹${feeToShow}`
                              : `₹${myOrder.maxDeliveryFee}`}
                          </span>
                        </div>
                        {!isSettled && (
                          <div className="flex justify-between text-[#FFD400]">
                            <span>Live tier ({activeCount} in)</span>
                            <span>{currentTierFee === 0 ? "FREE" : `₹${currentTierFee}`}</span>
                          </div>
                        )}
                        {estOrActualRefund > 0 && (
                          <div className="flex justify-between text-[#7FE29E] font-bold">
                            <span>
                              {isSettled
                                ? myOrder.paymentStatus === "REFUNDED"
                                  ? "Full refund issued"
                                  : "Refunded at cutoff"
                                : "Est. refund at cutoff"}
                            </span>
                            <span>+₹{estOrActualRefund}</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 mt-1 border-t border-white/15 font-extrabold text-[14px]">
                          <span className="text-white">
                            {isSettled ? "Final paid" : "Est. final you pay"}
                          </span>
                          <span className="text-[#FFD400]">₹{finalTotal}</span>
                        </div>
                        {!isSettled && (
                          <p className="text-[11px] text-neutral-400 pt-1">
                            Up to ₹{maxHeld} held on {myOrder.paymentMethod}. Fee drops automatically once the cutoff timer closes.
                          </p>
                        )}
                        {isSettled && (
                          <p className="text-[11px] text-[#7FE29E] font-semibold pt-1">
                            Status: {myOrder.paymentStatus.replaceAll("_", " ")}
                          </p>
                        )}
                      </>
                    );
                  })()}
                </div>
                {drop.status === "OPEN" && activeCount < drop.capacityCap && (
                  <button
                    type="button"
                    onClick={switchToNewStudent}
                    className="w-full mt-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12px] font-bold border border-white/15 transition-colors"
                  >
                    + Join as another student
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-[18px] bg-white border border-[#E8E8E8] p-5 space-y-4">
                <div className="flex items-center gap-2 font-bold text-[17px] text-[#1C1C1C]">
                  <ShoppingBag className="w-5 h-5 text-[#FC8019]" />
                  Your Drop Bag
                </div>

                {cart.length === 0 ? (
                  <p className="text-[13px] text-[#696969] py-4 text-center bg-[#F8F8F8] rounded-xl">
                    Add a dish from {kitchen.name} to reserve your spot in the{" "}
                    {drop.deliveryTimeLabel} drop.
                  </p>
                ) : (
                  <>
                    <div className="space-y-2 text-[13px]">
                      {cart.map((c) => (
                        <div
                          key={c.menuItemId}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate font-medium">
                            {c.quantity}× {c.name}
                          </span>
                          <span className="font-semibold tabular-nums">
                            ₹{c.lineTotal}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#F0F0F0]">
                      <input
                        value={alias}
                        onChange={(e) => setAlias(e.target.value)}
                        placeholder="First name"
                        className="h-9 px-3 rounded-lg border border-[#E8E8E8] text-[13px] outline-none focus:border-[#FC8019]"
                      />
                      <input
                        value={room}
                        onChange={(e) => setRoom(e.target.value)}
                        placeholder="Room e.g. Rm 214"
                        className="h-9 px-3 rounded-lg border border-[#E8E8E8] text-[13px] outline-none focus:border-[#FC8019]"
                      />
                    </div>

                    {/* Payment method preview (matching MCP payment modes, no VPA input) */}
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "UPI" as const, label: "UPI", icon: QrCode },
                        { id: "SwiggyPay" as const, label: "Money", icon: Wallet },
                        { id: "Cash" as const, label: "Cash", icon: Banknote },
                      ].map((pm) => {
                        const Icon = pm.icon;
                        const active = paymentMethod === pm.id;
                        return (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPaymentMethod(pm.id)}
                            className={`flex flex-col items-center gap-1 py-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                              active
                                ? "bg-[#FFF3E8] border-[#FC8019] text-[#FC8019]"
                                : "border-[#E8E8E8] text-[#696969]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            {pm.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="border-t border-[#F0F0F0] pt-3 space-y-1.5 text-[13px] tabular-nums">
                      <div className="flex justify-between text-[#696969]">
                        <span>Item total</span>
                        <span>₹{itemTotal}</span>
                      </div>
                      <div className="flex justify-between text-[#696969]">
                        <span>GST (5%)</span>
                        <span>₹{taxes}</span>
                      </div>
                      <div className="flex justify-between text-[#696969]">
                        <span>Max delivery escrow</span>
                        <span>₹40</span>
                      </div>
                      {currentTierFee < 40 && (
                        <div className="flex justify-between text-[#267E3E] font-semibold">
                          <span>Refund at cutoff ({activeCount} in)</span>
                          <span>−₹{40 - currentTierFee}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-[#1C1C1C] pt-1 border-t border-[#F0F0F0]">
                        <span>Hold now (escrow)</span>
                        <span>₹{maxPayable}</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-[#267E3E] text-[15px]">
                        <span>Est. final after cutoff</span>
                        <span>₹{itemTotal + taxes + currentTierFee}</span>
                      </div>
                    </div>

                    {overCap && (
                      <p className="text-[12px] text-[#D93025] font-semibold">
                        Exceeds Swiggy Builders Club ₹{BUILDERS_CLUB_CART_CAP} cap. Remove an item.
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={submitting || overCap || drop.status !== "OPEN"}
                      onClick={handleJoin}
                      className="w-full h-[46px] rounded-[10px] bg-[#FC8019] hover:bg-[#e57214] disabled:bg-[#CFCFCF] text-white font-bold text-[14px] transition-colors"
                    >
                      {submitting
                        ? "Authorizing…"
                        : `Authorize ₹${maxPayable} & Join Drop`}
                    </button>
                    <p className="text-[11px] text-[#696969] flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#267E3E] shrink-0" />
                      Simulated escrow. Under 4 joiners at cutoff → keep or full refund.
                    </p>
                  </>
                )}

                {feedback && (
                  <p className="text-[12px] font-semibold text-[#267E3E] bg-[#EAF7EE] p-2.5 rounded-lg">
                    {feedback}
                  </p>
                )}
              </div>
            )}

            {/* Neighbours joined (anonymized hostel labels) */}
            <div className="rounded-[18px] bg-white border border-[#E8E8E8] p-5 space-y-3">
              <h3 className="text-[15px] font-bold text-[#1C1C1C]">
                Neighbours in this drop ({activeCount}/{drop.capacityCap})
              </h3>
              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {drop.orders.map((o) => (
                  <div
                    key={o.id}
                    className={`flex items-center justify-between text-[13px] py-2 px-2.5 rounded-lg ${
                      o.paymentStatus === "REFUNDED"
                        ? "bg-[#FEF2F2] text-[#9C9C9C] line-through"
                        : studentSessionId && o.studentSessionId === studentSessionId
                        ? "bg-[#FFF3E8]"
                        : "bg-[#F8F8F8]"
                    }`}
                  >
                    <div>
                      <span className="font-semibold text-[#1C1C1C]">
                        {o.studentAlias}
                      </span>{" "}
                      <span className="text-[#696969] text-[12px]">
                        · {o.roomLabel}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white border border-[#E8E8E8] text-[#1C1C1C]">
                      {o.bagCode}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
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

