"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import {
  BirthdayCakeConfig,
  ChocolateBarConfig,
  CoffeeConfig,
  CupcakeConfig,
  DEFAULT_PACKAGING,
  FlowerBouquetConfig,
  PackagingConfig,
  PRODUCT_CATALOG,
  ProductType,
  TeddyBearConfig,
} from "@/lib/types";
import { SceneWrapper } from "@/components/three/SceneWrapper";
import { GiftBox3D } from "@/components/three/GiftBox3D";
import {
  BirthdayCake3D,
  ChocolateBar3D,
  CoffeeCup3D,
  Cupcake3D,
  FlowerBouquet3D,
  TeddyBear3D,
} from "@/components/three/ProductModels";
import { PackagingControls } from "./PackagingStep";
import { ShareStep } from "./ShareStep";
import { soundFX } from "@/lib/audio";

const STEPS = [
  { id: 1, label: "Craft" },
  { id: 2, label: "Details" },
  { id: 3, label: "Package" },
  { id: 4, label: "Share" },
];

function getDefaultConfig(product: ProductType): Record<string, unknown> {
  switch (product) {
    case "cupcakes":
      return {
        spongeFlavor: "vanilla",
        frostingColor: "#E8B9B7",
        frostingStyle: "swirl",
        linerColor: "#204537",
        topper: "cherry",
      } as unknown as Record<string, unknown>;
    case "chocolate-bars":
      return {
        chocolateType: "milk",
        inclusions: ["almonds", "gold-leaf"],
        moldPattern: "classic-squares",
        wrapperAccent: "#204537",
      } as unknown as Record<string, unknown>;
    case "flower-bouquets":
      return {
        flowers: ["rose", "tulip", "daisy"],
        palette: "blush",
        wrapColor: "#D9C3A3",
        stemCount: 5,
      } as unknown as Record<string, unknown>;
    case "teddy-bears":
      return {
        furColor: "#B68964",
        accessory: "ribbon-bow",
        accessoryColor: "#204537",
        expression: "happy",
      } as unknown as Record<string, unknown>;
    case "coffee":
      return {
        drinkType: "latte",
        cupColor: "#204537",
        latteArt: "heart",
        steamIntensity: "cozy",
      } as unknown as Record<string, unknown>;
    case "birthday-cakes":
      return {
        tierCount: 2,
        frostingColor: "#F5E9E2",
        dripColor: "#704A35",
        flavor: "vanilla",
        candleCount: 3,
        hasSprinkles: true,
      } as unknown as Record<string, unknown>;
    default:
      return {};
  }
}

export default function ProductStudio({ product }: { product: ProductType }) {
  const meta = useMemo(
    () => PRODUCT_CATALOG.find((p) => p.id === product) || PRODUCT_CATALOG[1],
    [product]
  );

  const [step, setStep] = useState(1);
  const [config, setConfig] = useState<Record<string, unknown>>(() =>
    getDefaultConfig(product)
  );
  const [packaging, setPackaging] = useState<PackagingConfig>({
    ...DEFAULT_PACKAGING,
    itemCount: 1,
  });
  const [peekOpen, setPeekOpen] = useState(false);

  const update = (patch: Record<string, unknown>) => {
    soundFX.playClick();
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const renderProductModel = (scale = 1) => {
    switch (product) {
      case "cupcakes":
        return <Cupcake3D config={config as unknown as CupcakeConfig} scale={scale} />;
      case "chocolate-bars":
        return (
          <ChocolateBar3D
            config={config as unknown as ChocolateBarConfig}
            scale={scale}
          />
        );
      case "flower-bouquets":
        return (
          <FlowerBouquet3D
            config={config as unknown as FlowerBouquetConfig}
            scale={scale}
          />
        );
      case "teddy-bears":
        return (
          <TeddyBear3D
            config={config as unknown as TeddyBearConfig}
            scale={scale}
          />
        );
      case "coffee":
        return <CoffeeCup3D config={config as unknown as CoffeeConfig} scale={scale} />;
      case "birthday-cakes":
        return (
          <BirthdayCake3D
            config={config as unknown as BirthdayCakeConfig}
            scale={scale}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-chocolate/80 font-medium">
            Atelier Studio
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-forest font-medium">
            Craft {meta.name}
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
                  setStep(s.id);
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Viewport */}
        <div className="lg:col-span-7 relative h-[380px] sm:h-[490px] rounded-[2rem] bg-ivory-dark/55 border border-forest/10 overflow-hidden shadow-cozy">
          <SceneWrapper
            cameraPosition={step >= 3 ? [2.6, 2.8, 3.9] : [0, 2.3, 3.8]}
            cameraTarget={[0, 0.75, 0]}
            enableOrbit
            autoRotate={step === 4}
          >
            {step <= 2 ? (
              <group position={[0, 0, 0]}>
                <mesh position={[0, -0.04, 0]} receiveShadow>
                  <cylinderGeometry args={[1.65, 1.75, 0.08, 44]} />
                  <meshStandardMaterial color="#EAE4D3" roughness={0.85} />
                </mesh>
                {renderProductModel(1.15)}
              </group>
            ) : (
              <GiftBox3D
                packaging={packaging}
                ribbonProgress={peekOpen ? 1 : 0}
                paperProgress={peekOpen ? 1 : 0}
                lidProgress={peekOpen ? 1 : 0}
              >
                {renderProductModel(0.75)}
              </GiftBox3D>
            )}
          </SceneWrapper>
        </div>

        {/* Controls */}
        <div className="lg:col-span-5 rounded-[2rem] bg-ivory-dark/50 border border-forest/10 p-6 shadow-cozy space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-forest font-medium">
                1. Base &amp; Palette
              </h2>

              {product === "cupcakes" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Sponge Flavor
                    </label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {(["vanilla", "chocolate", "strawberry", "matcha"] as const).map(
                        (f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => update({ spongeFlavor: f })}
                            className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                              config.spongeFlavor === f
                                ? "bg-forest text-ivory border-forest"
                                : "bg-ivory text-forest border-forest/15"
                            }`}
                          >
                            {f}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Frosting Color
                    </label>
                    <div className="flex gap-2.5 mt-2">
                      {["#E8B9B7", "#FFF5EE", "#C8A45D", "#A9C4A0", "#704A35"].map(
                        (hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => update({ frostingColor: hex })}
                            className={`w-8 h-8 rounded-full border-2 ${
                              config.frostingColor === hex
                                ? "border-forest scale-110"
                                : "border-forest/20"
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        )
                      )}
                    </div>
                  </div>
                </>
              )}

              {product === "chocolate-bars" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Cacao Blend
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {(["milk", "dark", "white", "ruby"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => update({ chocolateType: t })}
                        className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                          config.chocolateType === t
                            ? "bg-forest text-ivory border-forest"
                            : "bg-ivory text-forest border-forest/15"
                        }`}
                      >
                        {t} Chocolate
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product === "flower-bouquets" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Floral Palette
                    </label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {(["blush", "meadow", "sunset", "ivory"] as const).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => update({ palette: p })}
                          className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                            config.palette === p
                              ? "bg-forest text-ivory border-forest"
                              : "bg-ivory text-forest border-forest/15"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Bouquet Size ({String(config.stemCount)} blooms)
                    </label>
                    <input
                      type="range"
                      min={3}
                      max={7}
                      value={Number(config.stemCount || 5)}
                      onChange={(e) => update({ stemCount: Number(e.target.value) })}
                      className="w-full mt-2 accent-forest"
                    />
                  </div>
                </>
              )}

              {product === "teddy-bears" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Plush Clay Fur
                  </label>
                  <div className="flex gap-3 mt-2">
                    {["#B68964", "#D8C3A5", "#704A35", "#E8B9B7", "#F5F2E9"].map(
                      (hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => update({ furColor: hex })}
                          className={`w-9 h-9 rounded-full border-2 ${
                            config.furColor === hex
                              ? "border-forest scale-110"
                              : "border-forest/20"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      )
                    )}
                  </div>
                </div>
              )}

              {product === "coffee" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Warm Drink
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {(["latte", "espresso", "matcha-latte", "hot-chocolate"] as const).map(
                      (d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => update({ drinkType: d })}
                          className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                            config.drinkType === d
                              ? "bg-forest text-ivory border-forest"
                              : "bg-ivory text-forest border-forest/15"
                          }`}
                        >
                          {d.replace("-", " ")}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {product === "birthday-cakes" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Cake Tiers
                    </label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[1, 2].map((tiers) => (
                        <button
                          key={tiers}
                          type="button"
                          onClick={() => update({ tierCount: tiers })}
                          className={`py-2.5 rounded-xl text-xs font-medium border ${
                            config.tierCount === tiers
                              ? "bg-forest text-ivory border-forest"
                              : "bg-ivory text-forest border-forest/15"
                          }`}
                        >
                          {tiers === 1 ? "Single Tier" : "Double Tier"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Frosting Shade
                    </label>
                    <div className="flex gap-2.5 mt-2">
                      {["#F5E9E2", "#E8B9B7", "#D9E4D7", "#E5D3A7", "#704A35"].map(
                        (hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => update({ frostingColor: hex })}
                            className={`w-8 h-8 rounded-full border-2 ${
                              config.frostingColor === hex
                                ? "border-forest scale-110"
                                : "border-forest/20"
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        )
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-forest font-medium">
                2. Finishing Details
              </h2>

              {product === "cupcakes" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Crown Topper
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {(["cherry", "sprinkles", "gold-pearl", "berry"] as const).map(
                      (t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => update({ topper: t })}
                          className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                            config.topper === t
                              ? "bg-forest text-ivory border-forest"
                              : "bg-ivory text-forest border-forest/15"
                          }`}
                        >
                          {t.replace("-", " ")}
                        </button>
                      )
                    )}
                  </div>
                </div>
              )}

              {product === "chocolate-bars" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Inclusions
                  </label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {(["almonds", "freeze-dried-berry", "gold-leaf", "sea-salt"] as const).map(
                      (inc) => {
                        const list = (config.inclusions as string[]) || [];
                        const active = list.includes(inc);
                        return (
                          <button
                            key={inc}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? list.filter((i) => i !== inc)
                                : [...list, inc];
                              update({ inclusions: next });
                            }}
                            className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                              active
                                ? "bg-forest text-ivory border-forest"
                                : "bg-ivory text-forest border-forest/15"
                            }`}
                          >
                            {inc.replace(/-/g, " ")}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              )}

              {product === "flower-bouquets" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Paper Wrap Shade
                  </label>
                  <div className="flex gap-2.5 mt-2">
                    {["#D9C3A3", "#F5F2E9", "#E8B9B7", "#204537"].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => update({ wrapColor: hex })}
                        className={`w-9 h-9 rounded-full border-2 ${
                          config.wrapColor === hex
                            ? "border-forest scale-110"
                            : "border-forest/20"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {product === "teddy-bears" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Cozy Accessory
                    </label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {(["ribbon-bow", "scarf", "heart-pillow", "flower-crown"] as const).map(
                        (a) => (
                          <button
                            key={a}
                            type="button"
                            onClick={() => update({ accessory: a })}
                            className={`py-2.5 rounded-xl text-xs capitalize font-medium border ${
                              config.accessory === a
                                ? "bg-forest text-ivory border-forest"
                                : "bg-ivory text-forest border-forest/15"
                            }`}
                          >
                            {a.replace("-", " ")}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Accessory Color
                    </label>
                    <div className="flex gap-2.5 mt-2">
                      {["#204537", "#E8B9B7", "#C8A45D", "#8F262C"].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => update({ accessoryColor: hex })}
                          className={`w-8 h-8 rounded-full border-2 ${
                            config.accessoryColor === hex
                              ? "border-forest scale-110"
                              : "border-forest/20"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {product === "coffee" && (
                <div>
                  <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                    Ceramic Cup Glaze
                  </label>
                  <div className="flex gap-2.5 mt-2">
                    {["#204537", "#E8B9B7", "#704A35", "#C8A45D", "#FBF7EF"].map(
                      (hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => update({ cupColor: hex })}
                          className={`w-9 h-9 rounded-full border-2 ${
                            config.cupColor === hex
                              ? "border-forest scale-110"
                              : "border-forest/20"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      )
                    )}
                  </div>
                </div>
              )}

              {product === "birthday-cakes" && (
                <>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Glaze Drip Color
                    </label>
                    <div className="flex gap-2.5 mt-2">
                      {["#704A35", "#E8B9B7", "#C8A45D", "#FFFDF7"].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => update({ dripColor: hex })}
                          className={`w-8 h-8 rounded-full border-2 ${
                            config.dripColor === hex
                              ? "border-forest scale-110"
                              : "border-forest/20"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-wider text-forest/65 font-medium">
                      Candles ({String(config.candleCount)})
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={Number(config.candleCount || 3)}
                      onChange={(e) => update({ candleCount: Number(e.target.value) })}
                      className="w-full mt-2 accent-forest"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <PackagingControls
              packaging={packaging}
              onChange={setPackaging}
              peekOpen={peekOpen}
              onTogglePeek={() => setPeekOpen((p) => !p)}
            />
          )}

          {step === 4 && (
            <ShareStep
              productType={product}
              productConfig={config}
              packaging={packaging}
            />
          )}

          <div className="flex items-center justify-between pt-4 border-t border-forest/10">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => {
                soundFX.playClick();
                setStep((s) => Math.max(1, s - 1));
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium text-forest/75 hover:text-forest disabled:opacity-35"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            {step < 4 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setStep((s) => Math.min(4, s + 1));
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-forest text-ivory text-xs font-medium hover:bg-forest-light shadow-sm"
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
