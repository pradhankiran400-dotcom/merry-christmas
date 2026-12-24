"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Gift, ShieldCheck, Sparkles } from "lucide-react";
import { PRODUCT_CATALOG } from "@/lib/types";
import { soundFX } from "@/lib/audio";
import { usePreferences } from "@/lib/preferences";

const LandingHeroCanvas = dynamic(
  () => import("@/components/three/LandingHeroCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center rounded-[2rem] bg-ivory-dark/60 border border-forest/10">
        <span className="font-serif text-lg text-forest/60 animate-pulse">
          Warming up the 3D studio…
        </span>
      </div>
    ),
  }
);

const PRODUCT_ICONS: Record<string, string> = {
  cookies: "🍪",
  cupcakes: "🧁",
  "chocolate-bars": "🍫",
  "flower-bouquets": "💐",
  "teddy-bears": "🧸",
  coffee: "☕",
  "birthday-cakes": "🎂",
};

export default function LandingPage() {
  const { reducedMotion } = usePreferences();

  return (
    <div className="min-h-screen pb-24">
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blush/35 border border-blush text-forest text-xs font-medium tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-chocolate" />
              Interactive 3D Virtual Atelier
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl leading-[1.06] text-forest font-medium">
              Craft something{" "}
              <span className="italic text-chocolate">tangible</span>, made just
              for them.
            </h1>

            <p className="text-base sm:text-lg text-forest/75 leading-relaxed max-w-md">
              Mix real ingredients, bake cookies in a warm 3D oven, tie a silk
              ribbon, and send an interactive keepsake they can actually unwrap,
              hold, and enjoy.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/craft/cookies"
                onClick={() => soundFX.playClick()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-forest text-ivory font-medium text-sm hover:bg-forest-light transition-all shadow-cozy hover:-translate-y-0.5"
              >
                Bake Cookies Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#catalog"
                onClick={() => soundFX.playClick()}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-forest/20 bg-ivory hover:bg-ivory-dark text-forest text-sm font-medium transition-colors"
              >
                Browse All 7 Gifts
              </a>
            </div>

            <div className="flex items-center gap-5 pt-3 text-xs text-forest/65">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-forest/70" />
                No signup required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-chocolate/80" />
                Zero tracking or read receipts
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="relative h-[360px] sm:h-[460px] rounded-[2rem] bg-gradient-to-b from-ivory-dark/40 to-ivory-dark/80 border border-forest/10 shadow-cozy-lg overflow-hidden">
              <LandingHeroCanvas />
              <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-ivory/85 backdrop-blur-sm border border-forest/10 text-xs text-forest/70">
                Drag to rotate the 3D gift box
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Feels — Minimal 3-step rhythm */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Craft by Hand",
              desc: "Drop ingredients into a clay bowl, whisk dough, shape treats, and watch them bake to golden perfection.",
            },
            {
              step: "02",
              title: "Wrap with Care",
              desc: "Choose a bespoke box silhouette, wrapping pattern, satin ribbon, stickers, and a short warm note.",
            },
            {
              step: "03",
              title: "Unwrap & Enjoy",
              desc: "Send one private link. Your friend unties the bow, opens the lid, and bites, sips, or hugs their 3D gift.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl bg-ivory-dark/45 border border-forest/10 p-6 sm:p-7"
            >
              <span className="font-serif text-sm tracking-widest text-gold font-semibold">
                {item.step}
              </span>
              <h3 className="font-serif text-2xl text-forest mt-2 font-medium">
                {item.title}
              </h3>
              <p className="text-sm text-forest/70 mt-2 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Product Catalog */}
      <section id="catalog" className="max-w-6xl mx-auto px-4 sm:px-6 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-chocolate/80 font-medium">
              The Atelier Catalog
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl text-forest mt-1.5 font-medium">
              Choose what to make
            </h2>
          </div>
          <p className="text-sm text-forest/70 max-w-sm">
            Every product is sculpted procedurally in 3D and comes with its own
            unwrapping &amp; tactile receiver experience.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {PRODUCT_CATALOG.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => soundFX.playClick()}
              className={`group relative rounded-3xl p-6 border transition-all duration-300 hover:-translate-y-1 hover:shadow-cozy ${
                item.featured
                  ? "sm:col-span-2 lg:col-span-2 bg-forest text-ivory border-forest"
                  : "bg-ivory-dark/50 text-forest border-forest/10 hover:border-forest/25"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${
                    item.featured ? "bg-ivory/15" : "bg-ivory shadow-sm"
                  }`}
                >
                  {PRODUCT_ICONS[item.id]}
                </span>
                <span
                  className={`text-xs px-3 py-1 rounded-full font-medium ${
                    item.featured
                      ? "bg-gold/25 text-gold-soft"
                      : "bg-ivory text-forest/70 border border-forest/10"
                  }`}
                >
                  {item.featured ? "Signature Experience" : item.craftTime}
                </span>
              </div>

              <h3 className="font-serif text-3xl mt-6 font-medium">
                {item.name}
              </h3>
              <p
                className={`text-sm mt-2 leading-relaxed max-w-md ${
                  item.featured ? "text-ivory/80" : "text-forest/70"
                }`}
              >
                {item.tagline}
              </p>

              <div
                className={`mt-6 inline-flex items-center gap-2 text-sm font-medium ${
                  item.featured ? "text-gold-soft" : "text-forest"
                }`}
              >
                Start crafting
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
