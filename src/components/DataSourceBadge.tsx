"use client";

import type { DataMode } from "@/lib/domain/types";

export function DataSourceBadge({ mode }: { mode: DataMode }) {
  if (mode === "demo") {
    return (
      <span
        title="Menu, payments and tracking are simulated for the live demo (Slide 5)"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FFD400] text-[#111111] border border-[#E5BE00] whitespace-nowrap"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" />
        Simulated Demo
      </span>
    );
  }
  return (
    <span
      title="Discovery & menus fetched from Swiggy Food MCP (POST mcp.swiggy.com/food)"
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EAF7EE] text-[#1E6B35] border border-[#BDE4C7] whitespace-nowrap"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#267E3E] animate-pulse" />
      {mode === "mcp-read" ? "Live Swiggy MCP (Read)" : "Hybrid Swiggy MCP"}
    </span>
  );
}

