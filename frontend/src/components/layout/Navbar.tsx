"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX, Sparkles, PauseCircle } from "lucide-react";
import { usePreferences } from "@/lib/preferences";
import { soundFX } from "@/lib/audio";

export function Navbar() {
  const pathname = usePathname();
  const { soundEnabled, toggleSound, reducedMotion, toggleReducedMotion } =
    usePreferences();

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-ivory/85 border-b border-forest/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          onClick={() => soundFX.playClick()}
          className="flex items-center gap-2.5 group"
        >
          <span className="w-8 h-8 rounded-full bg-forest text-ivory flex items-center justify-center font-serif text-lg shadow-sm group-hover:scale-105 transition-transform">
            M
          </span>
          <span className="font-serif text-2xl tracking-tight text-forest font-semibold">
            MadeForYou
          </span>
        </Link>

        <nav className="hidden sm:flex items-center gap-6 text-sm text-forest/75">
          <Link
            href="/#catalog"
            onClick={() => soundFX.playClick()}
            className={`hover:text-forest transition-colors ${
              pathname === "/" ? "text-forest font-medium" : ""
            }`}
          >
            Atelier
          </Link>
          <Link
            href="/craft/cookies"
            onClick={() => soundFX.playClick()}
            className={`hover:text-forest transition-colors ${
              pathname.startsWith("/craft/cookies")
                ? "text-forest font-medium"
                : ""
            }`}
          >
            Bake Cookies
          </Link>
          <Link
            href="/manage"
            onClick={() => soundFX.playClick()}
            className={`hover:text-forest transition-colors ${
              pathname.startsWith("/manage") ? "text-forest font-medium" : ""
            }`}
          >
            Manage Gift
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            title={soundEnabled ? "Sound on" : "Sound muted"}
            className="p-2 rounded-full border border-forest/15 bg-ivory hover:bg-ivory-dark text-forest/80 hover:text-forest transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-label={
              reducedMotion ? "Enable full motion" : "Enable reduced motion"
            }
            title={reducedMotion ? "Reduced motion active" : "Full motion active"}
            className={`p-2 rounded-full border transition-colors ${
              reducedMotion
                ? "border-gold bg-gold-soft/40 text-forest"
                : "border-forest/15 bg-ivory hover:bg-ivory-dark text-forest/80 hover:text-forest"
            }`}
          >
            {reducedMotion ? (
              <PauseCircle className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </button>

          <Link
            href="/craft/cookies"
            onClick={() => soundFX.playClick()}
            className="ml-1 px-4 py-2 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light transition-colors shadow-sm"
          >
            Craft a Gift
          </Link>
        </div>
      </div>
    </header>
  );
}
