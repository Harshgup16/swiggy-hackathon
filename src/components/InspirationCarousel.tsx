"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CategoryItem {
  id: string;
  label: string;
  query: string;
  imageUrl: string;
}

interface InspirationCarouselProps {
  items: CategoryItem[];
  activeQuery: string;
  onSelect: (query: string) => void;
}

export function InspirationCarousel({
  items,
  activeQuery,
  onSelect,
}: InspirationCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollBy = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section className="bg-[#F8F8F8] border-b border-[#EFEFEF] py-8">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 relative">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#1C1C1C]">
              Craving something late tonight?
            </h2>
            <p className="text-[13px] text-[#696969] mt-0.5">
              Pick a craving to filter Jaipur hostel drops &amp; live kitchens
            </p>
          </div>
          {activeQuery && (
            <button
              onClick={() => onSelect("")}
              className="text-[13px] font-semibold text-[#FC8019] hover:underline"
            >
              Clear filter
            </button>
          )}
        </div>

        {/* Floating left arrow */}
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => scrollBy(-380)}
          className="hidden sm:flex absolute left-0 lg:-left-3 top-[60%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#E8E8E8] shadow-[0_3px_12px_rgba(0,0,0,0.14)] items-center justify-center text-[#1C1C1C] hover:scale-105 transition-transform"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div
          ref={scrollerRef}
          className="flex items-start gap-7 overflow-x-auto no-scrollbar scroll-smooth pb-1 px-2"
        >
          {items.map((item) => {
            const selected = activeQuery.toLowerCase() === item.query.toLowerCase();
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(selected ? "" : item.query)}
                className="group flex flex-col items-center shrink-0 w-[112px] sm:w-[136px] text-center cursor-pointer"
              >
                <div
                  className={`carousel-item-img w-[104px] h-[104px] sm:w-[132px] sm:h-[132px] rounded-full overflow-hidden bg-white border-2 ${
                    selected
                      ? "border-[#FC8019] shadow-[0_6px_18px_rgba(252,128,25,0.28)]"
                      : "border-white shadow-[0_2px_10px_rgba(28,28,28,0.08)]"
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.label}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span
                  className={`mt-3 text-[14px] sm:text-[15px] font-medium transition-colors ${
                    selected ? "text-[#FC8019] font-semibold" : "text-[#363636]"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Floating right arrow */}
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => scrollBy(380)}
          className="hidden sm:flex absolute right-0 lg:-right-3 top-[60%] -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#E8E8E8] shadow-[0_3px_12px_rgba(0,0,0,0.14)] items-center justify-center text-[#1C1C1C] hover:scale-105 transition-transform"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}

