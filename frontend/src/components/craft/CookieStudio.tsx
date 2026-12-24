"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Flame, Sparkles, Utensils } from "lucide-react";
import {
  CookieConfig,
  CookieShape,
  CookieType,
  DEFAULT_COOKIE_CONFIG,
  DEFAULT_PACKAGING,
  PackagingConfig,
} from "@/lib/types";
import { SceneWrapper } from "@/components/three/SceneWrapper";
import { CookieMesh } from "@/components/three/CookieModels";
import { BakingTray3D, MixingBowl3D, Oven3D } from "@/components/three/BakingProps";
import { GiftBox3D } from "@/components/three/GiftBox3D";
import { PackagingControls } from "./PackagingStep";
import { ShareStep } from "./ShareStep";
import { soundFX } from "@/lib/audio";

const STEPS = [
  { id: 1, label: "Dough" },
  { id: 2, label: "Mix" },
  { id: 3, label: "Shape" },
  { id: 4, label: "Bake" },
  { id: 5, label: "Decorate" },
  { id: 6, label: "Package" },
  { id: 7, label: "Share" },
];

const COOKIE_TYPES: Array<{
  id: CookieType;
  name: string;
  desc: string;
  swatch: string;
}> = [
  {
    id: "chocolate-chip",
    name: "Chocolate Chip",
    desc: "Warm brown butter dough studded with dark chocolate.",
    swatch: "#C98D52",
  },
  {
    id: "double-chocolate",
    name: "Double Chocolate",
    desc: "Deep Dutch cocoa dough with melted fudge chunks.",
    swatch: "#492D20",
  },
  {
    id: "butter",
    name: "Butter Cookie",
    desc: "Golden, tender shortbread baked to a delicate crisp.",
    swatch: "#E2BA78",
  },
  {
    id: "red-velvet",
    name: "Red Velvet",
    desc: "Velvety crimson cocoa dough with cream chips.",
    swatch: "#8F262C",
  },
];

const INGREDIENTS = [
  { id: "flour", label: "Sifted Flour", emoji: "🌾" },
  { id: "butter", label: "Soft Butter", emoji: "🧈" },
  { id: "sugar", label: "Brown Sugar", emoji: "🍯" },
  { id: "egg", label: "Farm Egg", emoji: "🥚" },
  { id: "flavor", label: "Cocoa & Chips", emoji: "🍫" },
];

const SHAPES: Array<{ id: CookieShape; label: string }> = [
  { id: "round", label: "Classic Round" },
  { id: "heart", label: "Heart" },
  { id: "star", label: "Star" },
  { id: "bear", label: "Teddy Bear" },
  { id: "flower", label: "Blossom" },
];

const DRIZZLE_COLORS = [
  { hex: "#4E3222", label: "Dark Chocolate" },
  { hex: "#FFFDF7", label: "Vanilla Cream" },
  { hex: "#E8B9B7", label: "Strawberry" },
  { hex: "#C8A45D", label: "Salted Caramel" },
];

export function getBoxCookiePositions(
  count: number,
  arrangement: PackagingConfig["arrangement"]
): Array<[number, number, number]> {
  if (arrangement === "stacked") {
    return Array.from({ length: count }, (_, i) => [
      (i % 2 === 0 ? -0.06 : 0.06),
      0.1 + i * 0.16,
      (i % 2 === 0 ? 0.04 : -0.04),
    ]);
  }
  if (arrangement === "circle") {
    const r = count <= 2 ? 0.36 : 0.48;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2;
      return [Math.cos(a) * r, 0.12, Math.sin(a) * r];
    });
  }
  // grid / heart
  if (count === 2) return [[-0.4, 0.12, 0], [0.4, 0.12, 0]];
  if (count === 3) return [[-0.42, 0.12, 0.25], [0.42, 0.12, 0.25], [0, 0.12, -0.35]];
  if (count === 6) {
    return [
      [-0.55, 0.12, -0.34],
      [0, 0.12, -0.34],
      [0.55, 0.12, -0.34],
      [-0.55, 0.12, 0.34],
      [0, 0.12, 0.34],
      [0.55, 0.12, 0.34],
    ];
  }
  return [
    [-0.4, 0.12, -0.35],
    [0.4, 0.12, -0.35],
    [-0.4, 0.12, 0.35],
    [0.4, 0.12, 0.35],
  ];
}

export default function CookieStudio() {
  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<CookieConfig>({
    ...DEFAULT_COOKIE_CONFIG,
    bakeLevel: 0.08, // starts raw dough until Step 4 bake!
  });
  const [packaging, setPackaging] = useState<PackagingConfig>(DEFAULT_PACKAGING);

  // Step 2: Ingredients & Mixing
  const [addedIngredients, setAddedIngredients] = useState<string[]>([]);
  const [mixProgress, setMixProgress] = useState(0);
  const [isMixing, setIsMixing] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const mixTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Step 4: Oven Baking
  const [ovenStage, setOvenStage] = useState<
    "ready" | "door-open" | "tray-in" | "baking" | "baked" | "removed"
  >("ready");
  const bakeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Step 6: Packaging peek
  const [peekOpen, setPeekOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (mixTimerRef.current) clearInterval(mixTimerRef.current);
      if (bakeTimerRef.current) clearInterval(bakeTimerRef.current);
    };
  }, []);

  const addIngredient = (id: string) => {
    if (addedIngredients.includes(id)) return;
    soundFX.playDrop();
    setAddedIngredients((prev) => [...prev, id]);
  };

  const handleWhiskBurst = () => {
    if (addedIngredients.length === 0) return;
    soundFX.playWhisk();
    setIsMixing(true);
    setMixProgress((prev) => Math.min(1, prev + 0.25));
    setTimeout(() => setIsMixing(false), 650);
  };

  const handleAutoWhisk = () => {
    if (addedIngredients.length === 0 || mixProgress >= 1) return;
    setIsMixing(true);
    if (mixTimerRef.current) clearInterval(mixTimerRef.current);
    mixTimerRef.current = setInterval(() => {
      soundFX.playWhisk();
      setMixProgress((prev) => {
        const next = Math.min(1, prev + 0.14);
        if (next >= 1) {
          setIsMixing(false);
          if (mixTimerRef.current) clearInterval(mixTimerRef.current);
        }
        return next;
      });
    }, 260);
  };

  const handleOvenAction = () => {
    if (ovenStage === "ready") {
      soundFX.playOvenDoor();
      setOvenStage("door-open");
    } else if (ovenStage === "door-open") {
      soundFX.playClick();
      setOvenStage("tray-in");
    } else if (ovenStage === "tray-in") {
      soundFX.playOvenDoor();
      setOvenStage("baking");
      setConfig((prev) => ({ ...prev, bakeLevel: 0.1 }));
      if (bakeTimerRef.current) clearInterval(bakeTimerRef.current);
      bakeTimerRef.current = setInterval(() => {
        setConfig((prev) => {
          const nextBake = Math.min(1.0, prev.bakeLevel + 0.06);
          if (nextBake >= 1.0) {
            if (bakeTimerRef.current) clearInterval(bakeTimerRef.current);
            soundFX.playOvenDing();
            setOvenStage("baked");
          }
          return { ...prev, bakeLevel: nextBake };
        });
      }, 220);
    } else if (ovenStage === "baked") {
      soundFX.playOvenDoor();
      setOvenStage("removed");
    }
  };

  const handleGoNext = () => {
    soundFX.playClick();
    // Ensure cookies are nicely baked if user skips straight ahead from step 4
    if (step === 4 && config.bakeLevel < 0.75) {
      setConfig((prev) => ({ ...prev, bakeLevel: 0.95 }));
    }
    if (step === 3) {
      setPackaging((prev) => ({ ...prev, itemCount: config.cookieCount }));
    }
    setStep((s) => Math.min(7, s + 1));
  };

  const handleGoPrev = () => {
    soundFX.playClick();
    setStep((s) => Math.max(1, s - 1));
  };

  const boxCookiePositions = useMemo(
    () => getBoxCookiePositions(packaging.itemCount, packaging.arrangement),
    [packaging.itemCount, packaging.arrangement]
  );

  const cameraPreset = useMemo((): {
    pos: [number, number, number];
    target: [number, number, number];
  } => {
    switch (step) {
      case 1:
        return { pos: [0, 2.5, 3.1], target: [0, 0.15, 0] };
      case 2:
        return { pos: [0, 3.4, 3.8], target: [0, 0.55, 0] };
      case 3:
        return { pos: [0, 3.4, 3.4], target: [0, 0.1, 0] };
      case 4:
        return { pos: [0, 2.3, 5.2], target: [0, 1.0, 0] };
      case 5:
        return { pos: [0, 2.3, 2.7], target: [0, 0.12, 0] };
      default:
        return { pos: [2.6, 2.9, 3.9], target: [0, 0.6, 0] };
    }
  }, [step]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Header & Progress Stepper */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-chocolate/80 font-medium">
            Cookie Atelier
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-forest font-medium">
            Craft Your Cookies
          </h1>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  if (s.id >= 5 && config.bakeLevel < 0.75) {
                    setConfig((prev) => ({ ...prev, bakeLevel: 0.95 }));
                  }
                  setStep(s.id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-forest text-ivory shadow-sm"
                    : done
                    ? "bg-blush/45 text-forest border border-blush"
                    : "bg-ivory-dark/70 text-forest/65 hover:text-forest"
                }`}
              >
                {done ? <Check className="w-3 h-3" /> : <span>{s.id}</span>}
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace: 3D Studio + Cozy Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Interactive Viewport */}
        <div
          className={`lg:col-span-7 relative h-[380px] sm:h-[500px] rounded-[2rem] bg-ivory-dark/55 border-2 transition-colors overflow-hidden shadow-cozy ${
            isDragOver ? "border-gold bg-gold-soft/20" : "border-forest/10"
          }`}
          onDragOver={(e) => {
            if (step === 2) {
              e.preventDefault();
              setIsDragOver(true);
            }
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            if (step === 2) {
              e.preventDefault();
              setIsDragOver(false);
              const ing = e.dataTransfer.getData("text/plain");
              if (ing) addIngredient(ing);
            }
          }}
        >
          <SceneWrapper
            cameraPosition={cameraPreset.pos}
            cameraTarget={cameraPreset.target}
            enableOrbit
            autoRotate={step === 1 || step === 7}
            minDistance={2.0}
            maxDistance={8.5}
          >
            {step === 1 && (
              <group position={[0, 0.15, 0]}>
                <mesh position={[0, -0.14, 0]} receiveShadow>
                  <cylinderGeometry args={[1.45, 1.5, 0.1, 40]} />
                  <meshStandardMaterial color="#FBF7EF" roughness={0.6} />
                </mesh>
                <CookieMesh
                  config={{ ...config, bakeLevel: 0.95 }}
                  scale={1.45}
                  position={[0, 0.08, 0]}
                />
              </group>
            )}

            {step === 2 && (
              <MixingBowl3D
                addedIngredients={addedIngredients}
                mixProgress={mixProgress}
                isMixing={isMixing}
                cookieType={config.cookieType}
              />
            )}

            {step === 3 && (
              <BakingTray3D
                config={{ ...config, bakeLevel: 0.1 }}
                position={[0, 0.08, 0]}
              />
            )}

            {step === 4 && (
              <Oven3D
                config={config}
                doorOpen={ovenStage === "door-open" || ovenStage === "tray-in" || ovenStage === "removed"}
                trayInside={
                  ovenStage === "tray-in" ||
                  ovenStage === "baking" ||
                  ovenStage === "baked"
                }
                isBaking={ovenStage === "baking"}
              />
            )}

            {step === 5 && (
              <group position={[0, 0.15, 0]}>
                <mesh position={[0, -0.14, 0]} receiveShadow>
                  <cylinderGeometry args={[1.5, 1.55, 0.1, 40]} />
                  <meshStandardMaterial color="#EAE4D3" roughness={0.75} />
                </mesh>
                <CookieMesh
                  config={{ ...config, bakeLevel: Math.max(0.85, config.bakeLevel) }}
                  scale={1.55}
                  position={[0, 0.08, 0]}
                />
              </group>
            )}

            {(step === 6 || step === 7) && (
              <GiftBox3D
                packaging={packaging}
                ribbonProgress={peekOpen ? 1 : 0}
                paperProgress={peekOpen ? 1 : 0}
                lidProgress={peekOpen ? 1 : 0}
              >
                {boxCookiePositions.map((pos, idx) => (
                  <CookieMesh
                    key={idx}
                    config={{
                      ...config,
                      bakeLevel: Math.max(0.85, config.bakeLevel),
                    }}
                    position={pos}
                    rotation={[0, idx * 0.6, 0]}
                    scale={0.62}
                  />
                ))}
              </GiftBox3D>
            )}
          </SceneWrapper>

          {/* Contextual hint pill inside 3D viewport */}
          <div className="pointer-events-none absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-ivory/85 backdrop-blur-sm border border-forest/10 text-xs text-forest/75">
            {step === 2
              ? isDragOver
                ? "Release to drop into the bowl!"
                : "Drag or tap ingredients to drop into the 3D bowl"
              : step === 4
              ? ovenStage === "baking"
                ? `Baking… ${Math.round(config.bakeLevel * 100)}% golden`
                : ovenStage === "baked" || ovenStage === "removed"
                ? "Freshly baked & warm!"
                : "Follow the oven controls to bake"
              : "Drag to rotate • Scroll to zoom"}
          </div>
        </div>

        {/* Right Side Control Panel */}
        <div className="lg:col-span-5 rounded-[2rem] bg-ivory-dark/50 border border-forest/10 p-6 shadow-cozy space-y-6">
          {/* STEP 1: Select Cookie Type */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl text-forest font-medium">
                  1. Choose Your Cookie Base
                </h2>
                <p className="text-xs text-forest/65 mt-0.5">
                  Each dough bakes to its own rich clay color and flavor.
                </p>
              </div>
              <div className="space-y-2.5">
                {COOKIE_TYPES.map((type) => {
                  const selected = config.cookieType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setConfig((prev) => ({
                          ...prev,
                          cookieType: type.id,
                          toppings: {
                            ...prev.toppings,
                            chocolateChips:
                              type.id === "chocolate-chip" ||
                              type.id === "double-chocolate",
                          },
                        }));
                      }}
                      className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl border text-left transition-all ${
                        selected
                          ? "bg-forest text-ivory border-forest shadow-sm"
                          : "bg-ivory text-forest border-forest/15 hover:border-forest/35"
                      }`}
                    >
                      <span
                        className="w-9 h-9 rounded-full shrink-0 border border-white/30 shadow-inner"
                        style={{ backgroundColor: type.swatch }}
                      />
                      <div>
                        <p className="font-medium text-sm">{type.name}</p>
                        <p
                          className={`text-xs mt-0.5 ${
                            selected ? "text-ivory/75" : "text-forest/65"
                          }`}
                        >
                          {type.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Ingredients & Mixing */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl text-forest font-medium">
                  2. Prepare &amp; Mix Dough
                </h2>
                <p className="text-xs text-forest/65 mt-0.5">
                  Drag ingredients onto the 3D bowl (or tap them), then whisk
                  until smooth.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {INGREDIENTS.map((ing) => {
                  const added = addedIngredients.includes(ing.id);
                  return (
                    <button
                      key={ing.id}
                      type="button"
                      draggable={!added}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", ing.id);
                      }}
                      onClick={() => addIngredient(ing.id)}
                      disabled={added}
                      className={`flex flex-col items-center justify-center gap-1 p-3 rounded-2xl border text-xs font-medium transition-all ${
                        added
                          ? "bg-forest/10 border-forest/20 text-forest/50 cursor-default"
                          : "bg-ivory border-forest/15 text-forest hover:border-forest hover:-translate-y-0.5 cursor-grab active:cursor-grabbing shadow-sm"
                      }`}
                    >
                      <span className="text-xl">{ing.emoji}</span>
                      <span>{added ? "Added ✓" : ing.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Mix progress bar & Whisk controls */}
              <div className="rounded-2xl bg-ivory border border-forest/15 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-forest">
                    Dough Consistency
                  </span>
                  <span className="text-chocolate font-medium">
                    {Math.round(mixProgress * 100)}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-ivory-dark overflow-hidden">
                  <div
                    className="h-full bg-forest transition-all duration-300 rounded-full"
                    style={{ width: `${mixProgress * 100}%` }}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={addedIngredients.length === 0 || mixProgress >= 1}
                    onClick={handleWhiskBurst}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-forest text-ivory text-xs font-medium hover:bg-forest-light disabled:opacity-45 transition-colors"
                  >
                    <Utensils className="w-3.5 h-3.5" />
                    Whisk
                  </button>
                  <button
                    type="button"
                    disabled={addedIngredients.length === 0 || mixProgress >= 1}
                    onClick={handleAutoWhisk}
                    className="px-4 py-2.5 rounded-full border border-forest/20 bg-ivory hover:bg-ivory-dark text-xs font-medium text-forest disabled:opacity-45 transition-colors"
                  >
                    Auto-Mix
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Shape Cookies */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl text-forest font-medium">
                  3. Shape &amp; Arrange
                </h2>
                <p className="text-xs text-forest/65 mt-0.5">
                  Pick a cutter silhouette and arrange your batch on parchment.
                </p>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                  Cookie Shape
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                  {SHAPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        setConfig((prev) => ({ ...prev, shape: s.id }));
                      }}
                      className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                        config.shape === s.id
                          ? "bg-forest text-ivory border-forest shadow-sm"
                          : "bg-ivory text-forest border-forest/15 hover:border-forest/35"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                  Cookies on Tray
                </label>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {[2, 3, 4, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        soundFX.playDrop();
                        setConfig((prev) => ({ ...prev, cookieCount: n }));
                        setPackaging((prev) => ({ ...prev, itemCount: n }));
                      }}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        config.cookieCount === n
                          ? "bg-forest text-ivory border-forest"
                          : "bg-ivory text-forest border-forest/15 hover:border-forest/35"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Bake in Interactive 3D Oven */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl text-forest font-medium">
                  4. Bake in the Oven
                </h2>
                <p className="text-xs text-forest/65 mt-0.5">
                  Open the enamel door, slide your tray in, and watch the dough
                  turn warm golden brown.
                </p>
              </div>

              <div className="rounded-2xl bg-ivory border border-forest/15 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-forest">
                    <Flame className="w-4 h-4 text-chocolate" />
                    Bake Doneness (180°C)
                  </span>
                  <span className="font-medium text-chocolate">
                    {config.bakeLevel < 0.35
                      ? "Raw Dough"
                      : config.bakeLevel < 0.85
                      ? "Rising & Warming"
                      : "Golden Baked"}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-ivory-dark overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-gold-soft via-gold to-chocolate transition-all duration-200 rounded-full"
                    style={{ width: `${Math.min(100, config.bakeLevel * 100)}%` }}
                  />
                </div>

                {ovenStage !== "removed" ? (
                  <button
                    type="button"
                    disabled={ovenStage === "baking"}
                    onClick={handleOvenAction}
                    className="w-full py-3 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light disabled:opacity-60 transition-colors shadow-sm"
                  >
                    {ovenStage === "ready" && "1. Open Oven Door"}
                    {ovenStage === "door-open" && "2. Slide Baking Tray Inside"}
                    {ovenStage === "tray-in" && "3. Close Door & Start Baking"}
                    {ovenStage === "baking" && "Baking in progress…"}
                    {ovenStage === "baked" && "4. Open Door & Remove Warm Tray"}
                  </button>
                ) : (
                  <div className="rounded-xl bg-forest/10 px-4 py-3 text-xs text-forest font-medium text-center">
                    ✨ Perfectly baked! Continue to decorate your cookies.
                  </div>
                )}
              </div>

              {/* Fine-tune toastiness slider */}
              <div>
                <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                  Fine-tune Bake Shade
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={1.25}
                  step={0.05}
                  value={Math.max(0.5, config.bakeLevel)}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      bakeLevel: parseFloat(e.target.value),
                    }))
                  }
                  className="w-full mt-2 accent-forest"
                />
                <div className="flex justify-between text-[11px] text-forest/60">
                  <span>Soft &amp; Pale</span>
                  <span>Golden</span>
                  <span>Crisp &amp; Toasty</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Decorate */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-2xl text-forest font-medium">
                  5. Add Finishing Touches
                </h2>
                <p className="text-xs text-forest/65 mt-0.5">
                  Layer chocolate chips, pastel sprinkles, toasted nuts, and
                  drizzle.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { key: "chocolateChips", label: "Chocolate Chips" },
                  { key: "sprinkles", label: "Pastel Sprinkles" },
                  { key: "nuts", label: "Toasted Nuts" },
                  { key: "drizzle", label: "Sweet Drizzle" },
                ].map((item) => {
                  const active = Boolean(
                    config.toppings[item.key as keyof typeof config.toppings]
                  );
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        soundFX.playSprinkle();
                        setConfig((prev) => ({
                          ...prev,
                          toppings: {
                            ...prev.toppings,
                            [item.key]: !active,
                          },
                        }));
                      }}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-2xl border text-xs font-medium transition-all ${
                        active
                          ? "bg-forest text-ivory border-forest shadow-sm"
                          : "bg-ivory text-forest border-forest/15 hover:border-forest/35"
                      }`}
                    >
                      <span>{item.label}</span>
                      <Sparkles className="w-3.5 h-3.5 opacity-80" />
                    </button>
                  );
                })}
              </div>

              {config.toppings.drizzle && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Drizzle Flavor
                  </label>
                  <div className="flex flex-wrap gap-2.5 mt-2">
                    {DRIZZLE_COLORS.map((d) => (
                      <button
                        key={d.hex}
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setConfig((prev) => ({
                            ...prev,
                            toppings: { ...prev.toppings, drizzleColor: d.hex },
                          }));
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border ${
                          config.toppings.drizzleColor === d.hex
                            ? "border-forest bg-ivory font-medium"
                            : "border-forest/15 bg-ivory/60"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-forest/20"
                          style={{ backgroundColor: d.hex }}
                        />
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 6: Packaging */}
          {step === 6 && (
            <PackagingControls
              packaging={packaging}
              onChange={(next) => {
                setPackaging(next);
                setConfig((prev) => ({ ...prev, cookieCount: next.itemCount }));
              }}
              showArrangement
              peekOpen={peekOpen}
              onTogglePeek={() => setPeekOpen((p) => !p)}
            />
          )}

          {/* STEP 7: Share */}
          {step === 7 && (
            <ShareStep
              productType="cookies"
              productConfig={config as unknown as Record<string, unknown>}
              packaging={packaging}
            />
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-forest/10">
            <button
              type="button"
              onClick={handleGoPrev}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-forest/75 hover:text-forest disabled:opacity-35 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>

            {step < 7 && (
              <button
                type="button"
                onClick={handleGoNext}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-forest text-ivory text-xs font-medium hover:bg-forest-light transition-colors shadow-sm"
              >
                Next: {STEPS[step].label}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
