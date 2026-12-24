"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Heart, RotateCcw, Sparkles, Utensils } from "lucide-react";
import {
  BirthdayCakeConfig,
  ChocolateBarConfig,
  CoffeeConfig,
  CookieConfig,
  CupcakeConfig,
  DEFAULT_COOKIE_CONFIG,
  FlowerBouquetConfig,
  PublicGift,
  TeddyBearConfig,
} from "@/lib/types";
import { SceneWrapper } from "@/components/three/SceneWrapper";
import { GiftBox3D } from "@/components/three/GiftBox3D";
import {
  CookieCrumbs,
  CookieMesh,
  getCookieColor,
} from "@/components/three/CookieModels";
import {
  BirthdayCake3D,
  ChocolateBar3D,
  CoffeeCup3D,
  Cupcake3D,
  FlowerBouquet3D,
  TeddyBear3D,
} from "@/components/three/ProductModels";
import { getBoxCookiePositions } from "@/components/craft/CookieStudio";
import { soundFX } from "@/lib/audio";
import { usePreferences } from "@/lib/preferences";

type UnwrapStage = "wrapped" | "ribbon-untied" | "paper-peeled" | "opened";

export default function GiftReceiver({ gift }: { gift: PublicGift }) {
  const { reducedMotion } = usePreferences();
  const [stage, setStage] = useState<UnwrapStage>("wrapped");

  // Cookie interaction state
  const cookieCount =
    gift.product_type === "cookies"
      ? Math.max(1, Number(gift.packaging_config?.itemCount || 4))
      : 1;
  const [cookieBites, setCookieBites] = useState<number[]>(() =>
    Array(cookieCount).fill(0)
  );
  const [heldCookieIdx, setHeldCookieIdx] = useState<number | null>(null);
  const [crumbBurstKey, setCrumbBurstKey] = useState(0);

  // Other product interaction states
  const [cupcakeBites, setCupcakeBites] = useState(0);
  const [chocSquares, setChocSquares] = useState(0);
  const [selectedBloom, setSelectedBloom] = useState(-1);
  const [hugCount, setHugCount] = useState(0);
  const [coffeeSips, setCoffeeSips] = useState(0);
  const [cakeSlices, setCakeSlices] = useState(0);
  const [candlesLit, setCandlesLit] = useState(true);

  const ribbonProgress = stage === "wrapped" ? 0 : 1;
  const paperProgress =
    stage === "paper-peeled" || stage === "opened" ? 1 : 0;
  const lidProgress = stage === "opened" ? 1 : 0;

  const advanceUnwrap = () => {
    if (stage === "wrapped") {
      soundFX.playRibbonUntie();
      setStage("ribbon-untied");
    } else if (stage === "ribbon-untied") {
      soundFX.playRibbonUntie();
      setStage("paper-peeled");
    } else if (stage === "paper-peeled") {
      soundFX.playBoxOpen();
      setStage("opened");
    }
  };

  const handleReplay = () => {
    soundFX.playClick();
    setStage("wrapped");
    setCookieBites(Array(cookieCount).fill(0));
    setHeldCookieIdx(null);
    setCupcakeBites(0);
    setChocSquares(0);
    setSelectedBloom(-1);
    setHugCount(0);
    setCoffeeSips(0);
    setCakeSlices(0);
    setCandlesLit(true);
  };

  const cookieCfg = useMemo<CookieConfig>(() => {
    if (gift.product_type !== "cookies") return DEFAULT_COOKIE_CONFIG;
    return {
      ...DEFAULT_COOKIE_CONFIG,
      ...(gift.product_config as Partial<CookieConfig>),
    };
  }, [gift]);

  const boxPositions = useMemo(
    () =>
      getBoxCookiePositions(
        cookieCount,
        gift.packaging_config?.arrangement || "grid"
      ),
    [cookieCount, gift.packaging_config?.arrangement]
  );

  const handleCookieClick = (idx: number) => {
    if (stage !== "opened") return;
    if (heldCookieIdx !== idx) {
      soundFX.playClick();
      setHeldCookieIdx(idx);
      return;
    }
    // Take a visible bite!
    soundFX.playCrunch();
    setCrumbBurstKey((k) => k + 1);
    setCookieBites((prev) => {
      const next = [...prev];
      next[idx] = Math.min(4, (next[idx] || 0) + 1);
      if (next[idx] >= 4) {
        setHeldCookieIdx(null);
      }
      return next;
    });
  };

  const allCookiesEaten =
    gift.product_type === "cookies" && cookieBites.every((b) => b >= 4);

  const interactionHint = useMemo(() => {
    if (stage === "wrapped") return "Tap the satin ribbon (or button below) to untie it";
    if (stage === "ribbon-untied") return "Tap the box to gently peel away the wrapping";
    if (stage === "paper-peeled") return "Tap the lid to open your gift";

    switch (gift.product_type) {
      case "cookies":
        if (allCookiesEaten) return "Every last crumb enjoyed! Replay anytime.";
        if (heldCookieIdx !== null) {
          const left = 4 - (cookieBites[heldCookieIdx] || 0);
          return `Tap the lifted cookie to take a bite (${left} ${
            left === 1 ? "bite" : "bites"
          } left)`;
        }
        return "Tap any cookie to pick it up and take a bite";
      case "cupcakes":
        return cupcakeBites >= 4
          ? "Sweet & finished! Replay anytime."
          : "Tap the cupcake to take a bite";
      case "chocolate-bars":
        return chocSquares >= 6
          ? "All 6 squares savored! Replay anytime."
          : `Tap the bar to snap a square (${6 - chocSquares} left)`;
      case "flower-bouquets":
        return selectedBloom >= 0
          ? `Inspecting bloom #${selectedBloom + 1} — tap another or rotate`
          : "Rotate the bouquet and tap individual flowers";
      case "teddy-bears":
        return hugCount > 0
          ? `Teddy hugged ${hugCount} ${hugCount === 1 ? "time" : "times"}!`
          : "Tap the teddy bear to give it a cozy hug";
      case "coffee":
        return coffeeSips >= 5
          ? "Cup is warm & empty! Replay to refill."
          : `Tap the cup to take a warm sip (${5 - coffeeSips} sips left)`;
      case "birthday-cakes":
        return cakeSlices >= 6
          ? "Every slice enjoyed! Replay anytime."
          : "Tap the cake to cut & enjoy a slice";
      default:
        return "Drag to rotate your 3D gift";
    }
  }, [
    stage,
    gift.product_type,
    allCookiesEaten,
    heldCookieIdx,
    cookieBites,
    cupcakeBites,
    chocSquares,
    selectedBloom,
    hugCount,
    coffeeSips,
    cakeSlices,
  ]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Top Sender Banner */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blush/35 border border-blush text-xs font-medium text-forest">
          <Gift className="w-3.5 h-3.5 text-chocolate" />
          Handcrafted by {gift.sender_name}
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl text-forest font-medium">
          {gift.recipient_name
            ? `For ${gift.recipient_name}`
            : "A gift made just for you"}
        </h1>
        {gift.note && stage === "opened" && (
          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-serif italic text-xl text-chocolate max-w-lg mx-auto pt-1"
          >
            &ldquo;{gift.note}&rdquo;
          </motion.p>
        )}
      </div>

      {/* Main 3D Stage */}
      <div className="relative h-[430px] sm:h-[540px] rounded-[2.25rem] bg-ivory-dark/55 border border-forest/10 shadow-cozy-lg overflow-hidden">
        <SceneWrapper
          cameraPosition={
            stage === "opened" ? [0, 3.1, 4.1] : [2.4, 2.7, 4.2]
          }
          cameraTarget={[0, 0.75, 0]}
          enableOrbit
          minDistance={2.2}
          maxDistance={8}
        >
          <GiftBox3D
            packaging={gift.packaging_config}
            ribbonProgress={ribbonProgress}
            paperProgress={paperProgress}
            lidProgress={lidProgress}
            onRibbonTap={stage === "wrapped" ? advanceUnwrap : undefined}
            onBoxTap={
              stage === "ribbon-untied" || stage === "paper-peeled"
                ? advanceUnwrap
                : undefined
            }
          >
            {/* Cookies */}
            {gift.product_type === "cookies" && (
              <group>
                {boxPositions.map((pos, idx) => {
                  const isHeld = heldCookieIdx === idx;
                  const bites = cookieBites[idx] || 0;
                  return (
                    <CookieMesh
                      key={idx}
                      config={cookieCfg}
                      position={isHeld ? [0, 0.95, 0.3] : pos}
                      rotation={isHeld ? [0.45, 0.2, 0] : [0, idx * 0.6, 0]}
                      scale={isHeld ? 1.1 : 0.62}
                      bites={bites}
                      interactive={stage === "opened"}
                      onClick={() => handleCookieClick(idx)}
                    />
                  );
                })}
                <CookieCrumbs
                  burstKey={crumbBurstKey}
                  color={getCookieColor(cookieCfg.cookieType, cookieCfg.bakeLevel)}
                  origin={[0, 0.95, 0.3]}
                />
              </group>
            )}

            {/* Cupcake */}
            {gift.product_type === "cupcakes" && (
              <group>
                <Cupcake3D
                  config={gift.product_config as unknown as CupcakeConfig}
                  bites={cupcakeBites}
                  scale={0.95}
                  onInteract={
                    stage === "opened"
                      ? () => {
                          soundFX.playCrunch();
                          setCrumbBurstKey((k) => k + 1);
                          setCupcakeBites((b) => Math.min(4, b + 1));
                        }
                      : undefined
                  }
                />
                <CookieCrumbs burstKey={crumbBurstKey} color="#E8B9B7" origin={[0, 0.85, 0]} />
              </group>
            )}

            {/* Chocolate Bar */}
            {gift.product_type === "chocolate-bars" && (
              <group>
                <ChocolateBar3D
                  config={gift.product_config as unknown as ChocolateBarConfig}
                  squaresEaten={chocSquares}
                  scale={0.95}
                  onInteract={
                    stage === "opened"
                      ? () => {
                          soundFX.playCrunch();
                          setCrumbBurstKey((k) => k + 1);
                          setChocSquares((s) => Math.min(6, s + 1));
                        }
                      : undefined
                  }
                />
                <CookieCrumbs burstKey={crumbBurstKey} color="#704A35" origin={[0, 0.5, 0]} />
              </group>
            )}

            {/* Flower Bouquet */}
            {gift.product_type === "flower-bouquets" && (
              <FlowerBouquet3D
                config={gift.product_config as unknown as FlowerBouquetConfig}
                selectedBloom={selectedBloom}
                scale={0.95}
                onInteract={
                  stage === "opened"
                    ? (idx) => {
                        soundFX.playPetal();
                        setSelectedBloom(idx);
                      }
                    : undefined
                }
              />
            )}

            {/* Teddy Bear */}
            {gift.product_type === "teddy-bears" && (
              <TeddyBear3D
                config={gift.product_config as unknown as TeddyBearConfig}
                hugPulse={hugCount}
                scale={0.95}
                onInteract={
                  stage === "opened"
                    ? () => {
                        soundFX.playSqueak();
                        setHugCount((h) => h + 1);
                      }
                    : undefined
                }
              />
            )}

            {/* Coffee */}
            {gift.product_type === "coffee" && (
              <CoffeeCup3D
                config={gift.product_config as unknown as CoffeeConfig}
                sips={coffeeSips}
                scale={0.95}
                onInteract={
                  stage === "opened"
                    ? () => {
                        if (coffeeSips < 5) {
                          soundFX.playSip();
                          setCoffeeSips((s) => s + 1);
                        }
                      }
                    : undefined
                }
              />
            )}

            {/* Birthday Cake */}
            {gift.product_type === "birthday-cakes" && (
              <BirthdayCake3D
                config={gift.product_config as unknown as BirthdayCakeConfig}
                slicesEaten={cakeSlices}
                candlesLit={candlesLit}
                scale={0.85}
                onInteract={
                  stage === "opened"
                    ? () => {
                        soundFX.playSlice();
                        setCakeSlices((s) => Math.min(6, s + 1));
                      }
                    : undefined
                }
              />
            )}
          </GiftBox3D>
        </SceneWrapper>

        {/* Floating Subtle Celebration Badge on Open */}
        <AnimatePresence>
          {stage === "opened" && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold-soft/85 text-forest text-xs font-medium shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-chocolate" />
              Unwrapped!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Interactive Hint Pill */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-ivory/90 backdrop-blur-sm border border-forest/15 text-xs font-medium text-forest shadow-sm whitespace-nowrap">
          {interactionHint}
        </div>
      </div>

      {/* Tactile Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        {stage !== "opened" ? (
          <button
            type="button"
            onClick={advanceUnwrap}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light transition-all shadow-cozy hover:-translate-y-0.5"
          >
            <Sparkles className="w-4 h-4 text-gold-soft" />
            {stage === "wrapped" && "Untie Ribbon"}
            {stage === "ribbon-untied" && "Peel Wrapping Paper"}
            {stage === "paper-peeled" && "Open Gift Box"}
          </button>
        ) : (
          <>
            {/* Quick accessible action button mirroring 3D tap */}
            {gift.product_type === "cookies" && !allCookiesEaten && (
              <button
                type="button"
                onClick={() => {
                  const target =
                    heldCookieIdx !== null
                      ? heldCookieIdx
                      : cookieBites.findIndex((b) => b < 4);
                  if (target >= 0) handleCookieClick(target);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light shadow-cozy"
              >
                <Utensils className="w-4 h-4" />
                {heldCookieIdx !== null ? "Take a Bite" : "Pick Up a Cookie"}
              </button>
            )}

            {gift.product_type === "birthday-cakes" && cakeSlices < 6 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playSip();
                    setCandlesLit((l) => !l);
                  }}
                  className="px-5 py-3 rounded-full border border-forest/20 bg-ivory hover:bg-ivory-dark text-sm font-medium text-forest"
                >
                  {candlesLit ? "Blow Out Candles" : "Relight Candles"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playSlice();
                    setCakeSlices((s) => Math.min(6, s + 1));
                  }}
                  className="px-6 py-3 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light shadow-cozy"
                >
                  Cut &amp; Eat a Slice
                </button>
              </>
            )}

            {gift.product_type === "teddy-bears" && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playSqueak();
                  setHugCount((h) => h + 1);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light shadow-cozy"
              >
                <Heart className="w-4 h-4 text-blush" />
                Hug Teddy
              </button>
            )}

            {gift.product_type === "coffee" && coffeeSips < 5 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playSip();
                  setCoffeeSips((s) => Math.min(5, s + 1));
                }}
                className="px-6 py-3 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light shadow-cozy"
              >
                Take a Warm Sip
              </button>
            )}

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-forest/20 bg-ivory hover:bg-ivory-dark text-sm font-medium text-forest transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Replay Experience
            </button>
          </>
        )}
      </div>

      {/* Gentle, Optional Return Gift Section (only after opening, zero pressure) */}
      {stage === "opened" && (
        <div className="pt-6 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 px-6 py-4 rounded-3xl bg-ivory-dark/55 border border-forest/10">
            <span className="text-sm text-forest/75">
              Enjoyed this keepsake from {gift.sender_name}?
            </span>
            <Link
              href="/#catalog"
              onClick={() => soundFX.playClick()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blush/50 hover:bg-blush/80 text-forest text-xs font-medium transition-colors"
            >
              <Gift className="w-3.5 h-3.5" />
              Make a gift back
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
