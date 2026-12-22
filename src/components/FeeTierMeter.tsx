"use client";

import { getCurrentDeliveryFee, getNextMilestone } from "@/lib/domain/pricing";

interface FeeTierMeterProps {
  joinerCount: number;
  midThreshold?: number;
  freeThreshold?: number;
  capacityCap?: number;
  compact?: boolean;
}

export function FeeTierMeter({
  joinerCount,
  midThreshold = 4,
  freeThreshold = 6,
  capacityCap = 10,
  compact = false,
}: FeeTierMeterProps) {
  const fee = getCurrentDeliveryFee(joinerCount, midThreshold, freeThreshold);
  const next = getNextMilestone(joinerCount, midThreshold, freeThreshold);
  const pct = Math.min(100, Math.round((joinerCount / freeThreshold) * 100));
  const midPos = Math.round((midThreshold / freeThreshold) * 100);

  return (
    <div className={compact ? "space-y-2" : "space-y-2.5"}>
      <div className="flex items-center justify-between gap-2 text-[13px]">
        <div className="flex items-center gap-2 font-semibold text-[#1C1C1C] tabular-nums">
          <span>
            {joinerCount} {joinerCount === 1 ? "neighbour" : "neighbours"} in
          </span>
          <span className="text-[#9C9C9C] font-normal">· Cap {capacityCap}</span>
        </div>
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-[6px] text-[12px] font-bold tabular-nums ${
            fee === 0
              ? "bg-[#267E3E] text-white"
              : fee === 20
              ? "bg-[#FFD400] text-[#111111]"
              : "bg-[#F4F4F5] text-[#1C1C1C]"
          }`}
        >
          {fee === 0 ? "FREE delivery" : `₹${fee} delivery now`}
        </span>
      </div>

      {/* Progress Track */}
      <div className="relative h-2.5 w-full rounded-full bg-[#EFEFEF] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            fee === 0 ? "bg-[#267E3E]" : "bg-[#FC8019]"
          }`}
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute top-0 bottom-0 w-[2px] bg-white"
          style={{ left: `${midPos}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-[11px] font-medium text-[#696969] tabular-nums">
        <span>0 · Max ₹40</span>
        <span
          className={
            joinerCount >= midThreshold ? "text-[#1C1C1C] font-bold" : ""
          }
        >
          {midThreshold} · ₹20
        </span>
        <span
          className={
            joinerCount >= freeThreshold ? "text-[#267E3E] font-bold" : ""
          }
        >
          {freeThreshold} · FREE
        </span>
      </div>

      {!compact && (
        <p className="text-[12px] text-[#696969]">
          {next ? (
            <>
              <span className="font-semibold text-[#1C1C1C]">
                {next.needed} more {next.needed === 1 ? "order" : "orders"}
              </span>{" "}
              unlocks <span className="font-semibold text-[#FC8019]">{next.label}</span>
            </>
          ) : (
            <span className="font-semibold text-[#267E3E]">
              Free delivery unlocked for every neighbour in this drop!
            </span>
          )}
        </p>
      )}
    </div>
  );
}

