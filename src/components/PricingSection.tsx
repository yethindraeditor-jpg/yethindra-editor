"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, MessageSquareQuote, Sparkles } from "lucide-react";
import { pricingData, type PricingItem } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

interface PricingSectionProps {
  onSelectPricing?: (item: PricingItem) => void;
}

const groups: Array<"All" | PricingItem["group"]> = [
  "All",
  "Short-Form & Social",
  "Long-Form & Weddings",
  "Ads, AI & Post-Production",
];

export function PricingSection({ onSelectPricing }: PricingSectionProps) {
  const [selectedGroup, setSelectedGroup] =
    useState<(typeof groups)[number]>("All");

  const visibleItems = useMemo(() => {
    if (selectedGroup === "All") return pricingData;
    return pricingData.filter((item) => item.group === selectedGroup);
  }, [selectedGroup]);

  const handleBookClick = (item: PricingItem) => {
    onSelectPricing?.(item);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCustomQuote = () => {
    onSelectPricing?.({
      id: "custom-quote",
      title: "Custom Project Quote",
      price: "Custom",
      group: "Ads, AI & Post-Production",
      note: "",
    });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="pricing"
      className="relative border-t border-white/10 bg-[#0a0a0e] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealOnScroll className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
              PRICING
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              SIMPLE &amp; TRANSPARENT PRICING.
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              Clear starting rates in Indian Rupees (INR) for creators, brands,
              events, and post-production projects.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {groups.map((group) => {
              const active = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#d4a853] text-[#060608]"
                      : "border border-white/15 bg-[#111116] text-zinc-300 hover:border-[#d4a853]/50 hover:text-white"
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </RevealOnScroll>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item, idx) => (
            <RevealOnScroll key={item.id} delayMs={(idx % 3) * 60}>
              <div
                className={`group relative flex h-full flex-col justify-between rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
                  item.featured
                    ? "border-[#d4a853]/55 bg-gradient-to-b from-[#171410] to-[#111116] shadow-[0_12px_40px_rgba(212,168,83,0.1)]"
                    : "border-white/10 bg-[#111116] hover:border-[#d4a853]/45"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-zinc-400">
                      {item.group}
                    </span>
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#d4a853]/45 bg-[#d4a853]/15 px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-[#f2cf84]">
                        <Sparkles className="h-3 w-3" /> Popular
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-[family-name:var(--font-syne)] text-xl font-bold text-white">
                    {item.title}
                  </h3>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-[#f2cf84]">
                      {item.price}
                    </span>
                  </div>

                  <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a853]" />
                    <span>{item.note}</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookClick(item)}
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold uppercase tracking-[0.15em] transition ${
                    item.featured
                      ? "bg-[#d4a853] text-[#060608] hover:bg-[#f2cf84]"
                      : "border border-white/15 bg-white/[0.04] text-white hover:border-[#d4a853] hover:bg-[#d4a853] hover:text-[#060608]"
                  }`}
                >
                  Select Package
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </RevealOnScroll>
          ))}
        </div>

        {/* Pricing Disclaimer + Custom Quote CTA */}
        <RevealOnScroll className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-white/12 bg-[#111116] p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <div>
            <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] text-[#f2cf84]">
              PRICING NOTE
            </p>
            <p className="mt-2 text-sm text-zinc-300 sm:text-base">
              Final pricing may vary depending on project requirements, duration
              and complexity.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCustomQuote}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#d4a853] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#060608] transition hover:bg-[#f2cf84]"
          >
            <MessageSquareQuote className="h-4 w-4" />
            CONTACT FOR CUSTOM QUOTE
          </button>
        </RevealOnScroll>
      </div>
    </section>
  );
}
