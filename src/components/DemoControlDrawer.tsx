"use client";

import { useState } from "react";
import Link from "next/link";
import {
  SlidersHorizontal,
  X,
  UserPlus,
  Clock,
  RotateCcw,
  AlertTriangle,
  Zap,
  Users,
} from "lucide-react";
import type { DataMode, DropSlot } from "@/lib/domain/types";
import { getActiveJoinerCount } from "@/lib/domain/pricing";

interface DemoControlDrawerProps {
  drop?: DropSlot;
  dataMode: DataMode;
  onDemoAction: (body: Record<string, unknown>) => Promise<unknown>;
  onTriggerCutoff?: (dropId: string) => Promise<void>;
}

export function DemoControlDrawer({
  drop,
  dataMode,
  onDemoAction,
  onTriggerCutoff,
}: DemoControlDrawerProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  const activeCount = drop ? getActiveJoinerCount(drop.orders) : 0;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-[320px] sm:w-[348px] bg-white rounded-2xl border border-[#E8E8E8] shadow-[0_14px_40px_rgba(28,28,28,0.18)] overflow-hidden">
          <div className="bg-[#111111] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#FFD400]" />
              <span className="text-[13px] font-bold tracking-wide uppercase">
                Pitch Demo Controls
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-neutral-300 hover:text-white p-1"
              aria-label="Close demo controls"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4 text-[12px]">
            {drop && (
              <div className="bg-[#F8F8F8] rounded-xl p-3 border border-[#EFEFEF] flex items-center justify-between">
                <div>
                  <div className="font-semibold text-[#1C1C1C]">{drop.label}</div>
                  <div className="text-[#696969] tabular-nums">
                    {activeCount} active · {drop.status}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#FFD400] text-[#111111] font-bold text-[11px]">
                  {drop.hostelBlockName.split("—")[0].trim()}
                </span>
              </div>
            )}

            {drop && (
              <>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#696969] mb-2">
                    Simulate Neighbours
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={busy !== null}
                      onClick={() =>
                        run("add1", () =>
                          onDemoAction({
                            type: "add_neighbours",
                            dropId: drop.id,
                            count: 1,
                          })
                        )
                      }
                      className="chip-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8E8E8] bg-white hover:bg-[#FFF3E8] hover:border-[#FC8019] font-semibold text-[#1C1C1C]"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[#FC8019]" /> +1 Joiner
                    </button>
                    <button
                      disabled={busy !== null}
                      onClick={() =>
                        run("set3", () =>
                          onDemoAction({
                            type: "set_joiners",
                            dropId: drop.id,
                            count: 3,
                          })
                        )
                      }
                      className="chip-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8E8E8] bg-white hover:bg-[#FEECEC] hover:border-[#D93025] font-semibold text-[#1C1C1C]"
                    >
                      <Users className="w-3.5 h-3.5 text-[#D93025]" /> Set 3 (Miss)
                    </button>
                    <button
                      disabled={busy !== null}
                      onClick={() =>
                        run("set4", () =>
                          onDemoAction({
                            type: "set_joiners",
                            dropId: drop.id,
                            count: 4,
                          })
                        )
                      }
                      className="chip-btn px-3 py-2 rounded-lg border border-[#E8E8E8] bg-white hover:bg-[#FFF9DB] hover:border-[#FFD400] font-semibold text-[#1C1C1C]"
                    >
                      Set 4 (₹20 Tier)
                    </button>
                    <button
                      disabled={busy !== null}
                      onClick={() =>
                        run("set6", () =>
                          onDemoAction({
                            type: "set_joiners",
                            dropId: drop.id,
                            count: 6,
                          })
                        )
                      }
                      className="chip-btn px-3 py-2 rounded-lg border border-[#E8E8E8] bg-white hover:bg-[#EAF7EE] hover:border-[#267E3E] font-semibold text-[#1C1C1C]"
                    >
                      Set 6 (FREE Tier)
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#696969] mb-2">
                    Clock &amp; Edge Cases
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      disabled={busy !== null}
                      onClick={() =>
                        run("cutoff", () =>
                          onTriggerCutoff
                            ? onTriggerCutoff(drop.id)
                            : fetch(`/api/drops/${drop.id}/cutoff`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ action: "trigger" }),
                              })
                        )
                      }
                      className="chip-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#FC8019] text-white font-semibold hover:bg-[#e57214]"
                    >
                      <Clock className="w-3.5 h-3.5" /> Jump Cutoff
                    </button>
                    <button
                      disabled={busy !== null}
                      onClick={() =>
                        run("late", () =>
                          onDemoAction({ type: "toggle_late", dropId: drop.id })
                        )
                      }
                      className={`chip-btn flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border font-semibold ${
                        drop.kitchenLateWarning
                          ? "bg-[#FEF2F2] border-[#D93025] text-[#B91C1C]"
                          : "bg-white border-[#E8E8E8] text-[#1C1C1C] hover:bg-[#F8F8F8]"
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {drop.kitchenLateWarning ? "Clear Late" : "Kitchen Late"}
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#696969] mb-2">
                Data Mode (Slide 5)
              </div>
              <div className="flex gap-1.5 bg-[#F4F4F5] p-1 rounded-lg">
                {(["demo", "mcp-read"] as DataMode[]).map((m) => (
                  <button
                    key={m}
                    disabled={busy !== null}
                    onClick={() =>
                      run(`mode-${m}`, () =>
                        onDemoAction({ type: "set_mode", mode: m })
                      )
                    }
                    className={`flex-1 py-1.5 rounded-md font-semibold transition-colors ${
                      dataMode === m
                        ? "bg-white text-[#1C1C1C] shadow-sm"
                        : "text-[#696969] hover:text-[#1C1C1C]"
                    }`}
                  >
                    {m === "demo" ? "Simulated" : "Live MCP Read"}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#EFEFEF] flex items-center justify-between gap-2">
              <div className="flex gap-2 text-[11px] font-semibold">
                <Link href="/kitchen" className="text-[#FC8019] hover:underline">
                  Kitchen
                </Link>
                <Link href="/rider" className="text-[#FC8019] hover:underline">
                  Rider
                </Link>
                <Link href="/ops" className="text-[#FC8019] hover:underline">
                  Ops
                </Link>
              </div>
              <button
                disabled={busy !== null}
                onClick={() =>
                  run("reset", () =>
                    onDemoAction(
                      drop
                        ? { type: "reset_drop", dropId: drop.id }
                        : { type: "reset_all" }
                    )
                  )
                }
                className="flex items-center gap-1 text-[11px] font-semibold text-[#696969] hover:text-[#1C1C1C]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111111] text-white text-[13px] font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.22)] hover:scale-[1.03] active:scale-[0.98] transition-transform"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#FFD400]" />
          Demo Controls
        </button>
      )}
    </div>
  );
}

