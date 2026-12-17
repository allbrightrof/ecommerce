import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      {/* Subtle ambient background accent */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 md:grid-cols-12 md:gap-10 md:py-16 lg:gap-16 lg:py-24">
        {/* Left Editorial Column */}
        <div className="flex flex-col items-start md:col-span-6">
          <div
            className="animate-fade-up inline-flex items-center gap-2 border border-border bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent"
            style={{ animationDelay: "0ms" }}
          >
            <Sparkles className="h-3 w-3" strokeWidth={1.75} />
            <span>New Season Edit</span>
          </div>

          <h1
            className="animate-fade-up font-display mt-5 max-w-xl text-4xl font-medium leading-[1.05] tracking-tight text-foreground sm:mt-6 sm:text-5xl lg:text-6xl xl:text-7xl"
            style={{ animationDelay: "90ms" }}
          >
            Everything you love.
            <span className="mt-1 block italic text-accent">
              Curated for everyday.
            </span>
          </h1>

          <p
            className="animate-fade-up mt-5 max-w-md text-sm leading-7 text-muted sm:mt-6 sm:text-base"
            style={{ animationDelay: "180ms" }}
          >
            Elevated essentials across fashion, technology, beauty and modern
            living — thoughtfully selected for enduring quality and understated
            style.
          </p>

          <div
            className="animate-fade-up mt-8 flex w-full flex-col gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
            style={{ animationDelay: "260ms" }}
          >
            <Link
              href="/shop"
              className="group inline-flex items-center justify-center gap-3 bg-foreground px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-accent sm:px-8 sm:py-4"
            >
              <span>Shop Collection</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>

            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center justify-center border border-border bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-foreground transition-all duration-300 hover:border-foreground sm:px-8 sm:py-4"
            >
              New Arrivals
            </Link>
          </div>

          {/* Trust Indicators */}
          <div
            className="animate-fade-up mt-10 grid w-full grid-cols-1 gap-4 border-t border-border pt-6 sm:mt-12 sm:grid-cols-3 sm:gap-5 sm:pt-7"
            style={{ animationDelay: "340ms" }}
          >
            <div className="flex items-start gap-2.5">
              <Sparkles
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.65}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Curated
                </p>
                <p className="mt-0.5 text-xs text-muted">Quality pieces</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.65}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Protected
                </p>
                <p className="mt-0.5 text-xs text-muted">Paystack secure</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Truck
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.65}
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Reliable
                </p>
                <p className="mt-0.5 text-xs text-muted">Swift dispatch</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Showcase Visual */}
        <div
          className="animate-fade-up relative md:col-span-6"
          style={{ animationDelay: "160ms" }}
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden border border-border bg-[#E8E1D6] shadow-[0_24px_60px_rgba(32,32,32,0.08)] md:aspect-[5/6]">
            <div
              className="animate-ken-burns absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&q=85')",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

            {/* Floating Editorial Card */}
            <Link
              href="/shop"
              className="group absolute bottom-4 left-4 right-4 flex items-center justify-between border border-white/30 bg-white/90 px-4 py-3.5 backdrop-blur-md transition-all duration-300 hover:bg-white sm:bottom-5 sm:left-5 sm:right-auto sm:min-w-[280px] sm:px-6 sm:py-4"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
                  The Everyday Edit
                </p>
                <p className="font-display mt-0.5 text-lg font-medium text-foreground sm:mt-1 sm:text-xl">
                  Find your next signature piece.
                </p>
              </div>
              <span className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center border border-border bg-background text-foreground transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
