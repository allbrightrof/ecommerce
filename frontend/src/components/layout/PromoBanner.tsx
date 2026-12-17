import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

export default function PromoBanner() {
  return (
    <section className="bg-white py-10 sm:py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="group relative flex min-h-[340px] items-center overflow-hidden border border-border bg-[#E8E1D6] px-6 py-12 sm:min-h-[380px] sm:px-10 sm:py-16 md:min-h-[400px] md:px-16">
            {/* Background image with subtle hover zoom */}
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 ease-out group-hover:scale-105"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85')",
              }}
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/25" />

            {/* Content */}
            <div className="relative z-10 max-w-xl text-white">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C8A3]">
                Limited Time Edit
              </p>

              <h2 className="font-display text-4xl font-medium leading-[1.08] tracking-tight md:text-5xl">
                Make Every Day
                <span className="mt-1 block italic text-[#E5C8A3]">
                  Something Special.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-white/85">
                Discover thoughtful, enduring pieces at prices designed for real
                life. Your next favourite find is one click away.
              </p>

              <Link
                href="/shop"
                className="group/btn mt-8 inline-flex items-center gap-3 bg-white px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-foreground transition-all duration-300 hover:bg-accent hover:text-white"
              >
                <span>Explore Products</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                  strokeWidth={1.75}
                />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
