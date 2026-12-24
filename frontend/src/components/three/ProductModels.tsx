"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  BirthdayCakeConfig,
  ChocolateBarConfig,
  CoffeeConfig,
  CupcakeConfig,
  FlowerBouquetConfig,
  TeddyBearConfig,
} from "@/lib/types";

/* =========================== 1. CUPCAKE =========================== */
const SPONGE_COLORS: Record<CupcakeConfig["spongeFlavor"], string> = {
  vanilla: "#F2DCA6",
  chocolate: "#5A3828",
  strawberry: "#E8A0A4",
  matcha: "#90AD7A",
};

export function Cupcake3D({
  config,
  bites = 0,
  onInteract,
  scale = 1,
}: {
  config: CupcakeConfig;
  bites?: number;
  onInteract?: () => void;
  scale?: number;
}) {
  if (bites >= 4) return null;
  const shrink = Math.max(0.32, 1 - bites * 0.2);

  return (
    <group
      scale={scale * shrink}
      position={[0, 0.05, 0]}
      onClick={(e) => {
        if (onInteract) {
          e.stopPropagation();
          onInteract();
        }
      }}
      onPointerOver={() => {
        if (onInteract) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (onInteract) document.body.style.cursor = "auto";
      }}
    >
      {/* Fluted paper liner */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.4, 0.68, 24]} />
        <meshStandardMaterial color={config.linerColor || "#E8B9B7"} roughness={0.78} />
      </mesh>
      {/* Sponge dome */}
      <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.55, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial
          color={SPONGE_COLORS[config.spongeFlavor] || "#F2DCA6"}
          roughness={0.85}
        />
      </mesh>
      {/* Clay Frosting Swirl tiers */}
      {bites < 3 && (
        <group position={[0, 0.88, 0]}>
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.36, 0.16, 14, 28]} />
            <meshStandardMaterial color={config.frostingColor || "#FFF5EE"} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.24, 0.14, 14, 24]} />
            <meshStandardMaterial color={config.frostingColor || "#FFF5EE"} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <coneGeometry args={[0.17, 0.26, 20]} />
            <meshStandardMaterial color={config.frostingColor || "#FFF5EE"} roughness={0.52} />
          </mesh>
        </group>
      )}
      {/* Topper */}
      {bites < 2 && (
        <group position={[0, 1.46, 0]}>
          {config.topper === "cherry" && (
            <group>
              <mesh castShadow>
                <sphereGeometry args={[0.11, 16, 16]} />
                <meshStandardMaterial color="#B52B36" roughness={0.25} />
              </mesh>
              <mesh position={[0.04, 0.14, 0]} rotation={[0, 0, -0.35]}>
                <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
                <meshStandardMaterial color="#204537" roughness={0.7} />
              </mesh>
            </group>
          )}
          {config.topper === "gold-pearl" && (
            <mesh castShadow>
              <sphereGeometry args={[0.09, 16, 16]} />
              <meshStandardMaterial color="#C8A45D" roughness={0.25} metalness={0.65} />
            </mesh>
          )}
          {config.topper === "berry" && (
            <mesh castShadow>
              <dodecahedronGeometry args={[0.11, 1]} />
              <meshStandardMaterial color="#7B2D4E" roughness={0.5} />
            </mesh>
          )}
          {config.topper === "sprinkles" && (
            <group position={[0, -0.35, 0]}>
              {[
                [0.24, 0.12, 0.14, "#E8B9B7"],
                [-0.22, 0.18, 0.16, "#C8A45D"],
                [0.12, 0.26, -0.22, "#9EC5AB"],
                [-0.14, 0.08, -0.24, "#F5F2E9"],
              ].map(([x, y, z, c], i) => (
                <mesh key={i} position={[x as number, y as number, z as number]} rotation={[0.4, i, 0.7]}>
                  <capsuleGeometry args={[0.02, 0.07, 4, 8]} />
                  <meshStandardMaterial color={c as string} roughness={0.35} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}
    </group>
  );
}

/* =========================== 2. CHOCOLATE BAR =========================== */
const CHOC_COLORS: Record<ChocolateBarConfig["chocolateType"], string> = {
  milk: "#704A35",
  dark: "#3B2218",
  white: "#F4EBD9",
  ruby: "#D98C96",
};

export function ChocolateBar3D({
  config,
  squaresEaten = 0,
  onInteract,
  scale = 1,
}: {
  config: ChocolateBarConfig;
  squaresEaten?: number;
  onInteract?: () => void;
  scale?: number;
}) {
  const color = CHOC_COLORS[config.chocolateType] || "#704A35";
  const totalSquares = 6;
  const remaining = Math.max(0, totalSquares - squaresEaten);

  if (remaining === 0) return null;

  return (
    <group
      scale={scale}
      position={[0, 0.14, 0]}
      rotation={[0.18, 0.2, 0]}
      onClick={(e) => {
        if (onInteract) {
          e.stopPropagation();
          onInteract();
        }
      }}
      onPointerOver={() => {
        if (onInteract) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (onInteract) document.body.style.cursor = "auto";
      }}
    >
      {/* Artisan foil + paper bottom sleeve */}
      <mesh position={[0, -0.02, 0.42]} castShadow receiveShadow>
        <boxGeometry args={[1.22, 0.22, 0.92]} />
        <meshStandardMaterial color={config.wrapperAccent || "#204537"} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.01, 0.02]}>
        <boxGeometry args={[1.18, 0.18, 0.24]} />
        <meshStandardMaterial color="#C8A45D" roughness={0.32} metalness={0.65} />
      </mesh>

      {/* 6 Snap-off chocolate squares (2 cols x 3 rows) */}
      {Array.from({ length: totalSquares }).map((_, idx) => {
        if (idx < squaresEaten) return null;
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = (col - 0.5) * 0.54;
        const z = (row - 1) * 0.52;
        return (
          <group key={idx} position={[x, 0.06, z]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.48, 0.16, 0.46]} />
              <meshStandardMaterial color={color} roughness={0.38} metalness={0.08} />
            </mesh>
            {/* Raised beveled pip */}
            <mesh position={[0, 0.09, 0]} castShadow>
              <boxGeometry args={[0.32, 0.06, 0.3]} />
              <meshStandardMaterial color={color} roughness={0.35} metalness={0.1} />
            </mesh>
            {config.inclusions.includes("almonds") && idx % 2 === 0 && (
              <mesh position={[0.08, 0.13, 0.04]} rotation={[0.2, 0.6, 0.1]}>
                <sphereGeometry args={[0.055, 10, 10]} />
                <meshStandardMaterial color="#C49A6C" roughness={0.75} />
              </mesh>
            )}
            {config.inclusions.includes("freeze-dried-berry") && idx % 2 === 1 && (
              <mesh position={[-0.07, 0.13, -0.05]}>
                <dodecahedronGeometry args={[0.045, 0]} />
                <meshStandardMaterial color="#C94B5C" roughness={0.65} />
              </mesh>
            )}
            {config.inclusions.includes("gold-leaf") && (
              <mesh position={[-0.05, 0.125, 0.06]}>
                <boxGeometry args={[0.07, 0.01, 0.06]} />
                <meshStandardMaterial color="#D9B35C" roughness={0.25} metalness={0.8} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* =========================== 3. FLOWER BOUQUET =========================== */
const PALETTE_COLORS: Record<FlowerBouquetConfig["palette"], string[]> = {
  blush: ["#E8B9B7", "#F3D9D7", "#D98A88", "#FFFDF7"],
  meadow: ["#E5C158", "#B39CD0", "#FFFDF7", "#E8B9B7"],
  sunset: ["#E07A5F", "#F2CC8F", "#E8B9B7", "#D96B52"],
  ivory: ["#FFFDF7", "#EAE4D3", "#E5D3A7", "#D7E2D4"],
};

export function FlowerBouquet3D({
  config,
  selectedBloom = -1,
  onInteract,
  scale = 1,
}: {
  config: FlowerBouquetConfig;
  selectedBloom?: number;
  onInteract?: (index: number) => void;
  scale?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const colors = PALETTE_COLORS[config.palette] || PALETTE_COLORS.blush;
  const count = Math.max(3, Math.min(7, config.stemCount || 5));

  const stems = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.36;
      return {
        x: Math.cos(angle) * r,
        z: Math.sin(angle) * r,
        y: i === 0 ? 1.52 : 1.32 + (i % 2) * 0.14,
        tiltX: Math.sin(angle) * 0.16,
        tiltZ: -Math.cos(angle) * 0.16,
        color: colors[i % colors.length],
      };
    });
  }, [count, colors]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.4) * 0.03;
  });

  return (
    <group ref={groupRef} scale={scale} position={[0, 0.05, 0]}>
      {/* Kraft paper bouquet cone */}
      <mesh position={[0, 0.65, 0]} rotation={[Math.PI, 0, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.68, 1.3, 28, 1, true]} />
        <meshStandardMaterial
          color={config.wrapColor || "#D9C3A3"}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Silk wrap ribbon */}
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.28, 0.045, 10, 24]} />
        <meshStandardMaterial color="#204537" roughness={0.45} />
      </mesh>

      {/* Stems & Blooms */}
      {stems.map((stem, idx) => {
        const isSelected = selectedBloom === idx;
        return (
          <group
            key={idx}
            position={[stem.x, 0, stem.z]}
            rotation={[stem.tiltX, 0, stem.tiltZ]}
            onClick={(e) => {
              if (onInteract) {
                e.stopPropagation();
                onInteract(idx);
              }
            }}
            onPointerOver={() => {
              if (onInteract) document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              if (onInteract) document.body.style.cursor = "auto";
            }}
          >
            {/* Green stem */}
            <mesh position={[0, stem.y * 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.028, stem.y, 10]} />
              <meshStandardMaterial color="#2D5E4B" roughness={0.75} />
            </mesh>
            {/* Leaf */}
            <mesh position={[0.1, stem.y * 0.68, 0]} rotation={[0.3, 0, -0.7]} scale={[1.5, 0.4, 0.7]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <meshStandardMaterial color="#3A725B" roughness={0.75} />
            </mesh>
            {/* Sculpted clay flower head */}
            <group position={[0, stem.y, 0]} scale={isSelected ? 1.22 : 1}>
              <mesh castShadow>
                <sphereGeometry args={[0.11, 14, 14]} />
                <meshStandardMaterial color="#E5C158" roughness={0.6} />
              </mesh>
              {Array.from({ length: 6 }).map((_, p) => {
                const a = (p / 6) * Math.PI * 2;
                return (
                  <mesh
                    key={p}
                    position={[Math.cos(a) * 0.14, 0.02, Math.sin(a) * 0.14]}
                    rotation={[0.4, -a, 0]}
                    scale={[1, 0.5, 1]}
                    castShadow
                  >
                    <sphereGeometry args={[0.115, 14, 12]} />
                    <meshStandardMaterial color={stem.color} roughness={0.62} />
                  </mesh>
                );
              })}
            </group>
          </group>
        );
      })}
    </group>
  );
}

/* =========================== 4. TEDDY BEAR =========================== */
export function TeddyBear3D({
  config,
  hugPulse = 0,
  onInteract,
  scale = 1,
}: {
  config: TeddyBearConfig;
  hugPulse?: number;
  onInteract?: () => void;
  scale?: number;
}) {
  const teddyRef = useRef<THREE.Group>(null);
  const pulseRef = useRef(0);
  const lastHug = useRef(hugPulse);

  if (hugPulse !== lastHug.current) {
    lastHug.current = hugPulse;
    pulseRef.current = 1;
  }

  useFrame((_, delta) => {
    if (!teddyRef.current) return;
    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - delta * 2.4);
      const bounce = Math.sin(pulseRef.current * Math.PI * 2) * 0.14;
      teddyRef.current.scale.set(
        scale * (1 + bounce * 0.6),
        scale * (1 - bounce * 0.4),
        scale * (1 + bounce * 0.6)
      );
      teddyRef.current.position.y = 0.05 + Math.abs(bounce) * 0.6;
    } else {
      teddyRef.current.scale.setScalar(scale);
      teddyRef.current.position.y = 0.05;
    }
  });

  const fur = config.furColor || "#B68964";

  return (
    <group
      ref={teddyRef}
      scale={scale}
      position={[0, 0.05, 0]}
      onClick={(e) => {
        if (onInteract) {
          e.stopPropagation();
          onInteract();
        }
      }}
      onPointerOver={() => {
        if (onInteract) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (onInteract) document.body.style.cursor = "auto";
      }}
    >
      {/* Chubby body */}
      <mesh position={[0, 0.56, 0]} scale={[1, 1.12, 0.92]} castShadow receiveShadow>
        <sphereGeometry args={[0.46, 24, 20]} />
        <meshStandardMaterial color={fur} roughness={0.88} />
      </mesh>
      {/* Tummy patch */}
      <mesh position={[0, 0.55, 0.36]} scale={[0.75, 0.85, 0.3]}>
        <sphereGeometry args={[0.3, 18, 16]} />
        <meshStandardMaterial color="#EBDAC8" roughness={0.9} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.24, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.39, 24, 20]} />
        <meshStandardMaterial color={fur} roughness={0.88} />
      </mesh>
      {/* Ears */}
      {[-0.3, 0.3].map((x, i) => (
        <mesh key={i} position={[x, 1.56, -0.02]} castShadow>
          <sphereGeometry args={[0.14, 16, 14]} />
          <meshStandardMaterial color={fur} roughness={0.88} />
        </mesh>
      ))}
      {/* Snout & nose */}
      <mesh position={[0, 1.16, 0.34]} scale={[1.1, 0.85, 0.8]}>
        <sphereGeometry args={[0.14, 16, 14]} />
        <meshStandardMaterial color="#EBDAC8" roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.21, 0.45]}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshStandardMaterial color="#3B2218" roughness={0.4} />
      </mesh>
      {/* Eyes */}
      {[-0.14, 0.14].map((x, i) => (
        <mesh key={i} position={[x, 1.31, 0.34]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color="#24150E" roughness={0.25} />
        </mesh>
      ))}
      {/* Rosy cheeks */}
      {[-0.22, 0.22].map((x, i) => (
        <mesh key={i} position={[x, 1.18, 0.31]} scale={[1, 0.65, 0.4]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#E8B9B7" roughness={0.8} />
        </mesh>
      ))}
      {/* Arms */}
      {[-0.46, 0.46].map((x, i) => (
        <mesh
          key={i}
          position={[x, 0.72, 0.1]}
          rotation={[0.2, 0, x < 0 ? 0.55 : -0.55]}
          castShadow
        >
          <capsuleGeometry args={[0.13, 0.24, 8, 16]} />
          <meshStandardMaterial color={fur} roughness={0.88} />
        </mesh>
      ))}
      {/* Legs */}
      {[-0.24, 0.24].map((x, i) => (
        <mesh key={i} position={[x, 0.18, 0.22]} rotation={[Math.PI / 2.2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.15, 0.22, 8, 16]} />
          <meshStandardMaterial color={fur} roughness={0.88} />
        </mesh>
      ))}

      {/* Accessory */}
      {config.accessory === "ribbon-bow" && (
        <group position={[0, 0.9, 0.32]}>
          <mesh>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshStandardMaterial color={config.accessoryColor || "#204537"} roughness={0.45} />
          </mesh>
          {[-0.12, 0.12].map((x, i) => (
            <mesh key={i} position={[x, 0, 0]} scale={[1.2, 0.7, 0.5]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial color={config.accessoryColor || "#204537"} roughness={0.45} />
            </mesh>
          ))}
        </group>
      )}
      {config.accessory === "scarf" && (
        <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.32, 0.085, 12, 24]} />
          <meshStandardMaterial color={config.accessoryColor || "#204537"} roughness={0.82} />
        </mesh>
      )}
      {config.accessory === "heart-pillow" && (
        <mesh position={[0, 0.62, 0.48]} scale={[1.1, 1.0, 0.5]} castShadow>
          <sphereGeometry args={[0.2, 16, 14]} />
          <meshStandardMaterial color={config.accessoryColor || "#E8B9B7"} roughness={0.7} />
        </mesh>
      )}
      {config.accessory === "flower-crown" && (
        <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.26, 0.05, 10, 24]} />
          <meshStandardMaterial color={config.accessoryColor || "#E8B9B7"} roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}

/* =========================== 5. COFFEE CUP =========================== */
const DRINK_COLORS: Record<CoffeeConfig["drinkType"], string> = {
  latte: "#B68256",
  espresso: "#3E2417",
  "matcha-latte": "#7D9B63",
  "hot-chocolate": "#5A3623",
};

export function CoffeeCup3D({
  config,
  sips = 0,
  onInteract,
  scale = 1,
}: {
  config: CoffeeConfig;
  sips?: number;
  onInteract?: () => void;
  scale?: number;
}) {
  const steamRefs = useRef<Array<THREE.Mesh | null>>([]);
  const liquidLevel = Math.max(0.12, 0.86 - sips * 0.16);
  const isEmpty = sips >= 5;

  useFrame((state) => {
    if (isEmpty) return;
    steamRefs.current.forEach((m, i) => {
      if (!m) return;
      const t = (state.clock.elapsedTime * 0.7 + i * 0.33) % 1;
      m.position.y = 1.05 + t * 0.85;
      m.position.x = Math.sin(state.clock.elapsedTime * 1.8 + i * 2) * 0.12;
      const s = Math.sin(t * Math.PI) * 0.16;
      m.scale.setScalar(Math.max(0.001, s));
    });
  });

  return (
    <group
      scale={scale}
      position={[0, 0.04, 0]}
      onClick={(e) => {
        if (onInteract) {
          e.stopPropagation();
          onInteract();
        }
      }}
      onPointerOver={() => {
        if (onInteract) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (onInteract) document.body.style.cursor = "auto";
      }}
    >
      {/* Ceramic saucer */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 0.72, 0.08, 36]} />
        <meshStandardMaterial color="#FBF7EF" roughness={0.48} />
      </mesh>
      {/* Mug body */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.48, 0.92, 36]} />
        <meshStandardMaterial color={config.cupColor || "#204537"} roughness={0.42} />
      </mesh>
      {/* Inner dark rim */}
      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.5, 0.46, 0.06, 32]} />
        <meshStandardMaterial color="#EAE4D3" roughness={0.6} />
      </mesh>
      {/* Mug handle */}
      <mesh position={[0.58, 0.54, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <torusGeometry args={[0.24, 0.065, 12, 24, Math.PI]} />
        <meshStandardMaterial color={config.cupColor || "#204537"} roughness={0.42} />
      </mesh>

      {/* Coffee Liquid surface */}
      {!isEmpty && (
        <group position={[0, liquidLevel + 0.12, 0]}>
          <mesh>
            <cylinderGeometry args={[0.48, 0.48, 0.05, 32]} />
            <meshStandardMaterial
              color={DRINK_COLORS[config.drinkType] || "#B68256"}
              roughness={0.25}
            />
          </mesh>
          {/* Foam Latte Art */}
          <mesh position={[0, 0.032, 0]} scale={[1.1, 0.25, 1.1]}>
            <sphereGeometry args={[0.18, 16, 12]} />
            <meshStandardMaterial color="#FFF8EE" roughness={0.6} />
          </mesh>
        </group>
      )}

      {/* Animated cozy steam puffs */}
      {!isEmpty &&
        [0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              steamRefs.current[i] = el;
            }}
            position={[0, 1.1 + i * 0.2, 0]}
          >
            <sphereGeometry args={[0.6, 12, 12]} />
            <meshStandardMaterial
              color="#FFFFFF"
              transparent
              opacity={0.32}
              roughness={1}
            />
          </mesh>
        ))}
    </group>
  );
}

/* =========================== 6. BIRTHDAY CAKE =========================== */
export function BirthdayCake3D({
  config,
  slicesEaten = 0,
  candlesLit = true,
  onInteract,
  scale = 1,
}: {
  config: BirthdayCakeConfig;
  slicesEaten?: number;
  candlesLit?: boolean;
  onInteract?: () => void;
  scale?: number;
}) {
  const totalSlices = 6;
  const remainingSlices = Math.max(0, totalSlices - slicesEaten);
  const sweep = (remainingSlices / totalSlices) * Math.PI * 2;
  const flameRefs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    if (!candlesLit) return;
    flameRefs.current.forEach((f, i) => {
      if (!f) return;
      f.scale.y = 1 + Math.sin(state.clock.elapsedTime * 11 + i) * 0.18;
    });
  });

  if (remainingSlices === 0) return null;

  const candles = Math.max(1, Math.min(5, config.candleCount || 3));

  return (
    <group
      scale={scale}
      position={[0, 0.05, 0]}
      onClick={(e) => {
        if (onInteract) {
          e.stopPropagation();
          onInteract();
        }
      }}
      onPointerOver={() => {
        if (onInteract) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (onInteract) document.body.style.cursor = "auto";
      }}
    >
      {/* Cake stand */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.15, 1.05, 0.1, 40]} />
        <meshStandardMaterial color="#FBF7EF" roughness={0.45} />
      </mesh>

      {/* Bottom tier (sliceable cylinder!) */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.92, 0.92, 0.76, 36, 1, false, 0, sweep]} />
        <meshStandardMaterial color={config.frostingColor || "#F5E9E2"} roughness={0.62} />
      </mesh>
      {/* Glaze drip top */}
      <mesh position={[0, 0.87, 0]}>
        <cylinderGeometry args={[0.93, 0.93, 0.06, 36, 1, false, 0, sweep]} />
        <meshStandardMaterial color={config.dripColor || "#704A35"} roughness={0.3} />
      </mesh>

      {/* Optional 2nd tier */}
      {config.tierCount === 2 && remainingSlices >= 2 && (
        <group position={[0, 1.18, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.62, 0.56, 32, 1, false, 0, sweep]} />
            <meshStandardMaterial color={config.frostingColor || "#F5E9E2"} roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <cylinderGeometry args={[0.63, 0.63, 0.05, 32, 1, false, 0, sweep]} />
            <meshStandardMaterial color={config.dripColor || "#704A35"} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Candles */}
      {remainingSlices >= 3 &&
        Array.from({ length: candles }).map((_, idx) => {
          const a = (idx / candles) * Math.min(sweep * 0.75, Math.PI * 1.6) + 0.3;
          const r = config.tierCount === 2 ? 0.28 : 0.42;
          const baseY = config.tierCount === 2 ? 1.52 : 0.96;
          return (
            <group key={idx} position={[Math.cos(a) * r, baseY, Math.sin(a) * r]}>
              <mesh position={[0, 0.16, 0]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 0.34, 12]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#E8B9B7" : "#C8A45D"}
                  roughness={0.5}
                />
              </mesh>
              {candlesLit && (
                <mesh
                  ref={(el) => {
                    flameRefs.current[idx] = el;
                  }}
                  position={[0, 0.4, 0]}
                >
                  <coneGeometry args={[0.045, 0.14, 10]} />
                  <meshStandardMaterial
                    color="#FFB84D"
                    emissive="#FF8C1A"
                    emissiveIntensity={1.6}
                  />
                </mesh>
              )}
            </group>
          );
        })}
    </group>
  );
}
