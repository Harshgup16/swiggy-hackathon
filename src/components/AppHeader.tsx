"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Search,
  ChevronDown,
  Bike,
  ChefHat,
  BarChart3,
  PackageCheck,
} from "lucide-react";
import type { DataMode, HostelBlock } from "@/lib/domain/types";
import { DataSourceBadge } from "./DataSourceBadge";

interface AppHeaderProps {
  blocks?: HostelBlock[];
  selectedBlockId?: string;
  onSelectBlock?: (id: string) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  dataMode?: DataMode;
}

const TABS = [
  { href: "/", label: "Squad Drops", icon: PackageCheck, match: (p: string) => p === "/" || p.startsWith("/drops") },
  { href: "/kitchen", label: "Kitchen", icon: ChefHat, match: (p: string) => p.startsWith("/kitchen") },
  { href: "/rider", label: "Rider", icon: Bike, match: (p: string) => p.startsWith("/rider") },
  { href: "/ops", label: "Ops & Economics", icon: BarChart3, match: (p: string) => p.startsWith("/ops") },
];

export function AppHeader({
  blocks = [],
  selectedBlockId,
  onSelectBlock,
  searchQuery = "",
  onSearchChange,
  dataMode = "demo",
}: AppHeaderProps) {
  const pathname = usePathname();
  const activeBlock = blocks.find((b) => b.id === selectedBlockId) ?? blocks[0];

  return (
    <header className="bg-white border-b border-[#F0F0F0] sticky top-0 z-30">
      {/* Top Row: Brand + Unified Location/Search Pill + Status */}
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-[74px] flex items-center gap-4 sm:gap-6">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FC8019] text-white font-extrabold text-[15px] tracking-tight shadow-sm group-hover:scale-105 transition-transform">
            SS
          </span>
          <div className="leading-none">
            <span className="block text-[20px] font-extrabold tracking-[-0.03em] text-[#1C1C1C]">
              swiggy<span className="text-[#FC8019]">squad</span>
            </span>
            <span className="block text-[10px] font-semibold tracking-wider uppercase text-[#9C9C9C] mt-0.5">
              Jaipur Campus
            </span>
          </div>
        </Link>

        {/* Unified Location + Search Bar (Zomato Delivery signature geometry) */}
        <div className="hidden md:flex flex-1 max-w-[660px] h-[52px] items-center bg-white border border-[#E8E8E8] rounded-[8px] shadow-[0_2px_8px_rgba(28,28,28,0.06)] px-3 gap-2">
          <div className="flex items-center gap-1.5 min-w-[205px] pr-2 border-r border-[#CFCFCF]">
            <MapPin className="w-[18px] h-[18px] text-[#FC8019] shrink-0" />
            {blocks.length > 0 && onSelectBlock ? (
              <div className="relative flex-1">
                <select
                  aria-label="Select hostel block"
                  value={selectedBlockId ?? activeBlock?.id}
                  onChange={(e) => onSelectBlock(e.target.value)}
                  className="w-full appearance-none bg-transparent text-[13px] font-medium text-[#1C1C1C] pr-5 outline-none cursor-pointer truncate"
                >
                  {blocks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#4F4F4F] pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
              </div>
            ) : (
              <span className="text-[13px] font-medium text-[#1C1C1C] truncate">
                {activeBlock?.name ?? "Block A — Malviya Wing"}
              </span>
            )}
          </div>
          <Search className="w-[18px] h-[18px] text-[#828282] ml-1 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search for drop kitchen, biryani, rolls or pizza"
            className="flex-1 bg-transparent text-[14px] text-[#1C1C1C] placeholder:text-[#9C9C9C] outline-none"
          />
        </div>

        <div className="ml-auto flex items-center gap-3 shrink-0">
          <DataSourceBadge mode={dataMode} />
        </div>
      </div>

      {/* Mobile Location / Search row */}
      {onSearchChange && (
        <div className="md:hidden px-4 pb-3">
          <div className="h-[44px] flex items-center bg-white border border-[#E8E8E8] rounded-[8px] shadow-[0_2px_6px_rgba(28,28,28,0.05)] px-3 gap-2">
            <Search className="w-4 h-4 text-[#828282] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search drop kitchen or dish..."
              className="flex-1 text-[13px] bg-transparent outline-none"
            />
          </div>
        </div>
      )}

      {/* Primary Circular-Icon Navigation Tabs */}
      <nav className="max-w-[1100px] mx-auto px-4 sm:px-6 flex items-center gap-5 sm:gap-9 overflow-x-auto no-scrollbar">
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative flex items-center gap-2.5 py-3 shrink-0 group"
            >
              <span
                className={`w-[42px] h-[42px] sm:w-[48px] sm:h-[48px] rounded-full flex items-center justify-center transition-colors duration-200 ${
                  active
                    ? "bg-[#FFF3E8] text-[#FC8019]"
                    : "bg-[#F4F4F5] text-[#696969] group-hover:bg-[#EAEAEB]"
                }`}
              >
                <Icon className="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px]" />
              </span>
              <span
                className={`text-[15px] sm:text-[17px] font-semibold tracking-[-0.01em] transition-colors duration-200 ${
                  active ? "text-[#FC8019]" : "text-[#696969] group-hover:text-[#1C1C1C]"
                }`}
              >
                {tab.label}
              </span>
              <span
                className={`tab-underline absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#FC8019] origin-left ${
                  active ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                }`}
              />
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

