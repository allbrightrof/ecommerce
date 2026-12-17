import { Truck, ShieldCheck, Award } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

type Benefit = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const benefits: Benefit[] = [
  {
    icon: Truck,
    title: "Fast & Reliable Delivery",
    description:
      "Get your orders dispatched safely and delivered reliably wherever you are.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description:
      "Shop with peace of mind through encrypted, server-verified Paystack checkout.",
  },
  {
    icon: Award,
    title: "Curated Quality",
    description:
      "Every piece is carefully selected to bring enduring value to your everyday life.",
  },
];

export default function WhyShopUs() {
  return (
    <section className="bg-background py-14 sm:py-20 border-t border-border">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-12 text-center">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              The Everyday Difference
            </p>

            <h2 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
              Why Shop With Us
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted">
              We make shopping effortless, secure and rewarding from discovery
              to doorstep delivery.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <Reveal key={benefit.title} delayMs={idx * 100}>
                <div className="group h-full border border-border bg-white px-8 py-10 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-accent/50 hover:shadow-[0_20px_45px_rgba(32,32,32,0.06)]">
                  <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center border border-border bg-background text-accent transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                    <Icon className="h-6 w-6" strokeWidth={1.6} />
                  </div>

                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted">
                    {benefit.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
