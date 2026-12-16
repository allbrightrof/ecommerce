"use client";

import { Truck, ShieldCheck, Sparkles } from "lucide-react";

const ITEMS = [
  { icon: Truck, text: "FREE NATIONWIDE SHIPPING ON ORDERS ABOVE ₦100,000" },
  { icon: ShieldCheck, text: "SECURED CHECKOUT POWERED BY PAYSTACK" },
  { icon: Sparkles, text: "CURATED MODERN ESSENTIALS FOR EVERYDAY LIFE" },
];

export default function AnnouncementBar() {
  const repeated = [...ITEMS, ...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="relative overflow-hidden bg-foreground text-white border-b border-white/10">
      <div className="animate-marquee py-2.5">
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="flex items-center gap-2.5 px-8 text-[11px] font-medium uppercase tracking-[0.2em] whitespace-nowrap text-white/90"
            >
              <Icon className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
              <span>{item.text}</span>
              <span className="ml-8 h-1 w-1 rounded-full bg-accent/70" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
