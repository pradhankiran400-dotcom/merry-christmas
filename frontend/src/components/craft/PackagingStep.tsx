"use client";

import React from "react";
import { BoxShape, PackagingConfig, WrappingPattern } from "@/lib/types";
import { soundFX } from "@/lib/audio";

const BOX_SHAPES: Array<{ id: BoxShape; label: string }> = [
  { id: "square", label: "Square" },
  { id: "round", label: "Round" },
  { id: "heart", label: "Heart" },
  { id: "bakery-long", label: "Bakery Long" },
];

const BOX_COLORS = [
  { hex: "#F5F2E9", label: "Warm Ivory" },
  { hex: "#E8B9B7", label: "Pastel Blush" },
  { hex: "#204537", label: "Forest Green" },
  { hex: "#D9C3A3", label: "Kraft Oat" },
  { hex: "#704A35", label: "Cocoa" },
  { hex: "#E5D3A7", label: "Honey Gold" },
];

const PATTERNS: Array<{ id: WrappingPattern; label: string }> = [
  { id: "solid", label: "Minimal Solid" },
  { id: "polka-dots", label: "Polka Dots" },
  { id: "stripes", label: "Pinstripes" },
  { id: "botanical", label: "Botanical" },
];

const RIBBON_COLORS = [
  { hex: "#204537", label: "Forest" },
  { hex: "#C8A45D", label: "Muted Gold" },
  { hex: "#E8B9B7", label: "Blush Silk" },
  { hex: "#704A35", label: "Chocolate" },
  { hex: "#8F262C", label: "Velvet Berry" },
];

const STICKERS = [
  { id: "heart", label: "Heart" },
  { id: "star", label: "Gold Star" },
  { id: "leaf", label: "Botanical Leaf" },
  { id: "sparkle", label: "Sparkle" },
  { id: "flower", label: "Blossom" },
  { id: "wax", label: "Wax Seal" },
];

interface PackagingStepProps {
  packaging: PackagingConfig;
  onChange: (next: PackagingConfig) => void;
  showArrangement?: boolean;
  peekOpen: boolean;
  onTogglePeek: () => void;
}

export function PackagingControls({
  packaging,
  onChange,
  showArrangement = false,
  peekOpen,
  onTogglePeek,
}: PackagingStepProps) {
  const toggleSticker = (id: string) => {
    soundFX.playSprinkle();
    const exists = packaging.stickers.includes(id);
    const stickers = exists
      ? packaging.stickers.filter((s) => s !== id)
      : [...packaging.stickers, id].slice(0, 6);
    onChange({ ...packaging, stickers });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-2xl text-forest font-medium">
            Wrap Your Gift
          </h3>
          <p className="text-xs text-forest/65 mt-0.5">
            Preview updates live in 3D as you customize.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onTogglePeek();
          }}
          className="px-3.5 py-1.5 rounded-full text-xs font-medium border border-forest/20 bg-ivory hover:bg-ivory-dark text-forest transition-colors"
        >
          {peekOpen ? "Close Lid" : "Peek Inside"}
        </button>
      </div>

      {/* Box Shape */}
      <div>
        <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
          Box Silhouette
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">
          {BOX_SHAPES.map((shape) => (
            <button
              key={shape.id}
              type="button"
              onClick={() => {
                soundFX.playClick();
                onChange({ ...packaging, boxShape: shape.id });
              }}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                packaging.boxShape === shape.id
                  ? "bg-forest text-ivory border-forest shadow-sm"
                  : "bg-ivory text-forest border-forest/15 hover:border-forest/35"
              }`}
            >
              {shape.label}
            </button>
          ))}
        </div>
      </div>

      {/* Box Color */}
      <div>
        <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
          Box Color
        </label>
        <div className="flex flex-wrap gap-2.5 mt-2">
          {BOX_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.label}
              onClick={() => {
                soundFX.playClick();
                onChange({ ...packaging, boxColor: c.hex });
              }}
              className={`w-8 h-8 rounded-full border-2 transition-transform ${
                packaging.boxColor === c.hex
                  ? "border-forest scale-110 ring-2 ring-gold/60"
                  : "border-forest/20 hover:scale-105"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      {/* Pattern */}
      <div>
        <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
          Wrapping Pattern
        </label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {PATTERNS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                soundFX.playClick();
                onChange({ ...packaging, wrappingPattern: p.id });
              }}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                packaging.wrappingPattern === p.id
                  ? "bg-forest text-ivory border-forest"
                  : "bg-ivory text-forest border-forest/15 hover:border-forest/35"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ribbon Color */}
      <div>
        <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
          Satin Ribbon
        </label>
        <div className="flex flex-wrap gap-2.5 mt-2">
          {RIBBON_COLORS.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.label}
              onClick={() => {
                soundFX.playClick();
                onChange({ ...packaging, ribbonColor: c.hex });
              }}
              className={`w-8 h-8 rounded-full border-2 transition-transform ${
                packaging.ribbonColor === c.hex
                  ? "border-forest scale-110 ring-2 ring-gold/60"
                  : "border-forest/20 hover:scale-105"
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>

      {/* Stickers */}
      <div>
        <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
          Decorative Stickers
        </label>
        <div className="flex flex-wrap gap-2 mt-2">
          {STICKERS.map((s) => {
            const active = packaging.stickers.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSticker(s.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? "bg-blush/50 border-chocolate/40 text-forest"
                    : "bg-ivory border-forest/15 text-forest/70 hover:border-forest/30"
                }`}
              >
                {active ? "✓ " : "+ "}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Arrangement & Count (for cookies) */}
      {showArrangement && (
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
              Cookie Count
            </label>
            <div className="flex gap-1.5 mt-2">
              {[2, 3, 4, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onChange({ ...packaging, itemCount: n });
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border ${
                    packaging.itemCount === n
                      ? "bg-forest text-ivory border-forest"
                      : "bg-ivory text-forest border-forest/15"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
              Arrangement
            </label>
            <div className="flex gap-1.5 mt-2">
              {(["grid", "circle", "stacked"] as const).map((arr) => (
                <button
                  key={arr}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    onChange({ ...packaging, arrangement: arr });
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs capitalize font-medium border ${
                    packaging.arrangement === arr
                      ? "bg-forest text-ivory border-forest"
                      : "bg-ivory text-forest border-forest/15"
                  }`}
                >
                  {arr}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
