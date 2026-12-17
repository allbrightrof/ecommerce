import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

type Category = {
  name: string;
  description: string;
  image: string;
  href: string;
};

const categories: Category[] = [
  {
    name: "Fashion",
    description: "Tailored silhouettes & everyday staples",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85",
    href: "/shop?category=fashion",
  },
  {
    name: "Electronics",
    description: "Refined tech designed for daily flow",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=85",
    href: "/shop?category=electronics",
  },
  {
    name: "Home & Living",
    description: "Warm accents for thoughtful spaces",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=85",
    href: "/shop?category=home-living",
  },
  {
    name: "Beauty",
    description: "Clean rituals to elevate your routine",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85",
    href: "/shop?category=beauty",
  },
];

export default function CategorySection() {
  return (
    <section className="bg-white py-14 sm:py-20 border-b border-border">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                Explore Our Collection
              </p>

              <h2 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
                Shop by Category
              </h2>

              <p className="mt-2.5 text-sm text-muted">
                Find everything you need, thoughtfully organized.
              </p>
            </div>

            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              <span>View all categories</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, idx) => (
            <Reveal key={category.name} delayMs={idx * 90}>
              <Link
                href={category.href}
                className="group relative block h-[340px] overflow-hidden border border-border bg-[#E8E1D6]"
              >
                {/* Background Image */}
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
                  style={{
                    backgroundImage: `url('${category.image}')`,
                  }}
                />

                {/* Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition-opacity duration-500 group-hover:from-black/85" />

                {/* Category Information */}
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="font-display text-2xl font-medium tracking-wide">
                    {category.name}
                  </h3>

                  <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                    {category.description}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C8A3] transition-colors group-hover:text-white">
                    <span>Explore</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1.5"
                      strokeWidth={1.75}
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
