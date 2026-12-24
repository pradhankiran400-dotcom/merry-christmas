"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CookieConfig, CookieShape, CookieType } from "@/lib/types";

const COOKIE_PALETTES: Record<
  CookieType,
  { raw: string; baked: string; toasted: string; chipColor: string }
> = {
  "chocolate-chip": {
    raw: "#EBD5B3",
    baked: "#C98D52",
    toasted: "#9F6331",
    chipColor: "#3D2216",
  },
  "double-chocolate": {
    raw: "#6F4E3C",
    baked: "#492D20",
    toasted: "#331D13",
    chipColor: "#24120A",
  },
  butter: {
    raw: "#F7E9C4",
    baked: "#E2BA78",
    toasted: "#C79652",
    chipColor: "#D6AE68",
  },
  "red-velvet": {
    raw: "#B84449",
    baked: "#8F262C",
    toasted: "#6A181D",
    chipColor: "#F6EFE4",
  },
};

export function getCookieColor(cookieType: CookieType, bakeLevel: number): string {
  const palette = COOKIE_PALETTES[cookieType] || COOKIE_PALETTES["chocolate-chip"];
  const raw = new THREE.Color(palette.raw);
  const baked = new THREE.Color(palette.baked);
  const toasted = new THREE.Color(palette.toasted);

  const clamped = Math.max(0, Math.min(1.25, bakeLevel));
  if (clamped <= 1) {
    return "#" + raw.lerp(baked, clamped).getHexString();
  }
  return "#" + baked.lerp(toasted, (clamped - 1) / 0.25).getHexString();
}

function createCookieShape(shape: CookieShape, bites: number): THREE.Shape {
  const s = new THREE.Shape();

  // If bitten, progressively reduce angular sweep for round or shrink/notch shape
  if (shape === "round") {
    const r = 0.52;
    if (bites === 0) {
      s.absarc(0, 0, r, 0, Math.PI * 2, false);
      return s;
    }
    // Create a clean bitten wedge with scalloped bite edge
    const cutAngle = Math.min(bites * 1.15, Math.PI * 1.55);
    const startAngle = cutAngle * 0.5;
    const endAngle = Math.PI * 2 - cutAngle * 0.5;
    s.absarc(0, 0, r, startAngle, endAngle, false);
    const x1 = Math.cos(endAngle) * r;
    const y1 = Math.sin(endAngle) * r;
    const x2 = Math.cos(startAngle) * r;
    const y2 = Math.sin(startAngle) * r;
    const mx = (x1 + x2) * 0.28;
    const my = (y1 + y2) * 0.28;
    s.quadraticCurveTo(mx, my, x2, y2);
    return s;
  }

  if (shape === "heart") {
    const scale = 0.54;
    s.moveTo(0, -0.78 * scale);
    s.bezierCurveTo(
      -0.95 * scale,
      -0.1 * scale,
      -0.95 * scale,
      0.78 * scale,
      -0.42 * scale,
      0.86 * scale
    );
    s.bezierCurveTo(
      -0.12 * scale,
      0.9 * scale,
      0,
      0.62 * scale,
      0,
      0.46 * scale
    );
    s.bezierCurveTo(
      0,
      0.62 * scale,
      0.12 * scale,
      0.9 * scale,
      0.42 * scale,
      0.86 * scale
    );
    s.bezierCurveTo(
      0.95 * scale,
      0.78 * scale,
      0.95 * scale,
      -0.1 * scale,
      0,
      -0.78 * scale
    );
    return s;
  }

  if (shape === "star") {
    const spikes = 5;
    const outerR = 0.58;
    const innerR = 0.31;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }

  if (shape === "flower") {
    const petals = 6;
    const points = 64;
    for (let i = 0; i <= points; i++) {
      const t = (i / points) * Math.PI * 2;
      const r = 0.44 + 0.12 * Math.cos(petals * t);
      const x = Math.cos(t) * r;
      const y = Math.sin(t) * r;
      if (i === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    return s;
  }

  // "bear" cute rounded bear head silhouette
  const pts = 72;
  for (let i = 0; i <= pts; i++) {
    const t = (i / pts) * Math.PI * 2;
    const earL = Math.exp(-Math.pow((t - Math.PI * 0.27) / 0.24, 2)) * 0.16;
    const earR = Math.exp(-Math.pow((t - Math.PI * 0.73) / 0.24, 2)) * 0.16;
    const r = 0.44 + earL + earR;
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

const CHIP_OFFSETS: Array<[number, number, number]> = [
  [-0.22, 0.16, 0.055],
  [0.18, 0.21, 0.052],
  [0.02, -0.02, 0.058],
  [-0.18, -0.19, 0.05],
  [0.24, -0.14, 0.052],
  [-0.04, 0.28, 0.048],
  [0.06, -0.26, 0.05],
];

const SPRINKLE_DATA: Array<[number, number, number, string]> = [
  [-0.26, 0.06, 0.4, "#E8B9B7"],
  [0.22, 0.14, 1.2, "#C8A45D"],
  [-0.08, 0.22, 2.1, "#9EC5AB"],
  [0.14, -0.22, 0.8, "#F4E3B2"],
  [-0.18, -0.16, 1.9, "#E8B9B7"],
  [0.04, 0.02, 0.2, "#FFFFFF"],
  [0.28, -0.04, 2.5, "#9EC5AB"],
  [-0.04, -0.27, 1.1, "#C8A45D"],
];

const NUT_OFFSETS: Array<[number, number, number]> = [
  [-0.14, 0.08, 0.4],
  [0.15, -0.06, 1.1],
  [-0.04, -0.18, 2.2],
  [0.1, 0.2, 0.7],
  [-0.24, -0.05, 1.6],
];

interface CookieMeshProps {
  config: CookieConfig;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  bites?: number;
  onClick?: () => void;
  interactive?: boolean;
  hovered?: boolean;
}

export function CookieMesh({
  config,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  bites = 0,
  onClick,
  interactive = false,
}: CookieMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const palette = COOKIE_PALETTES[config.cookieType] || COOKIE_PALETTES["chocolate-chip"];
  const bodyColor = useMemo(
    () => getCookieColor(config.cookieType, config.bakeLevel),
    [config.cookieType, config.bakeLevel]
  );

  const geometry = useMemo(() => {
    const shape = createCookieShape(config.shape, bites);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.045,
      bevelThickness: 0.045,
    });
    geom.rotateX(-Math.PI / 2);
    geom.center();
    return geom;
  }, [config.shape, bites]);

  // For non-round shapes, shrink smoothly with bites
  const biteScale =
    config.shape === "round" ? 1 : Math.max(0.2, 1 - bites * 0.22);

  useFrame((state) => {
    if (!groupRef.current || !interactive) return;
    groupRef.current.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * 2.2) * 0.03;
  });

  if (bites >= 4) return null;

  const chipVisibleCount = Math.max(1, CHIP_OFFSETS.length - bites * 2);

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale * biteScale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
      onPointerOver={() => {
        if (interactive) document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (interactive) document.body.style.cursor = "auto";
      }}
    >
      {/* Main clay-style cookie body */}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial
          color={bodyColor}
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>

      {/* Chocolate chips */}
      {config.toppings.chocolateChips &&
        CHIP_OFFSETS.slice(0, chipVisibleCount).map(([x, z, r], idx) => (
          <mesh key={`chip-${idx}`} position={[x, 0.09, z]} castShadow>
            <dodecahedronGeometry args={[r, 1]} />
            <meshStandardMaterial
              color={palette.chipColor}
              roughness={0.45}
              metalness={0.05}
            />
          </mesh>
        ))}

      {/* Pastel & golden sprinkles */}
      {config.toppings.sprinkles &&
        SPRINKLE_DATA.slice(0, Math.max(2, SPRINKLE_DATA.length - bites * 2)).map(
          ([x, z, rot, col], idx) => (
            <mesh
              key={`spr-${idx}`}
              position={[x, 0.1, z]}
              rotation={[Math.PI / 2, 0, rot]}
              castShadow
            >
              <capsuleGeometry args={[0.016, 0.055, 4, 8]} />
              <meshStandardMaterial color={col} roughness={0.35} />
            </mesh>
          )
        )}

      {/* Crushed toasted nuts */}
      {config.toppings.nuts &&
        NUT_OFFSETS.slice(0, Math.max(1, NUT_OFFSETS.length - bites)).map(
          ([x, z, rot], idx) => (
            <mesh
              key={`nut-${idx}`}
              position={[x, 0.095, z]}
              rotation={[0.2, rot, 0.3]}
              castShadow
            >
              <dodecahedronGeometry args={[0.045, 0]} />
              <meshStandardMaterial color="#B5835A" roughness={0.78} />
            </mesh>
          )
        )}

      {/* Decorative chocolate / vanilla drizzle */}
      {config.toppings.drizzle && bites < 3 && (
        <group position={[0, 0.105, 0]}>
          {[-0.18, 0, 0.18].map((zOff, idx) => (
            <mesh
              key={`drz-${idx}`}
              position={[0, 0, zOff]}
              rotation={[0, 0.18 * (idx - 1), Math.PI / 2]}
              castShadow
            >
              <capsuleGeometry args={[0.015, 0.56 - Math.abs(zOff) * 0.9, 4, 8]} />
              <meshStandardMaterial
                color={config.toppings.drizzleColor || "#4E3222"}
                roughness={0.28}
                metalness={0.06}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

interface CrumbParticle {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  age: number;
}

export function CookieCrumbs({
  burstKey,
  color = "#C98D52",
  origin = [0, 0.6, 0],
}: {
  burstKey: number;
  color?: string;
  origin?: [number, number, number];
}) {
  const particlesRef = useRef<CrumbParticle[]>([]);
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const lastBurstRef = useRef(0);

  if (burstKey !== lastBurstRef.current && burstKey > 0) {
    lastBurstRef.current = burstKey;
    const spawned: CrumbParticle[] = Array.from({ length: 14 }, (_, i) => ({
      id: burstKey * 100 + i,
      x: origin[0] + (Math.random() - 0.5) * 0.35,
      y: origin[1] + (Math.random() - 0.5) * 0.15,
      z: origin[2] + (Math.random() - 0.5) * 0.35,
      vx: (Math.random() - 0.5) * 1.9,
      vy: 0.7 + Math.random() * 1.4,
      vz: (Math.random() - 0.5) * 1.9,
      size: 0.025 + Math.random() * 0.035,
      age: 0,
    }));
    particlesRef.current = spawned;
  }

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    particlesRef.current.forEach((p, idx) => {
      p.age += dt;
      p.vy -= 4.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.02) {
        p.y = 0.02;
        p.vx *= 0.6;
        p.vz *= 0.6;
        p.vy = 0;
      }
      const mesh = meshRefs.current[idx];
      if (mesh) {
        mesh.position.set(p.x, p.y, p.z);
        mesh.rotation.x += dt * 4;
        mesh.rotation.y += dt * 3;
        const lifeScale = Math.max(0, 1 - p.age / 1.4);
        mesh.scale.setScalar(p.size * lifeScale * 18);
      }
    });
  });

  if (burstKey === 0) return null;

  return (
    <group>
      {Array.from({ length: 14 }).map((_, idx) => (
        <mesh
          key={`crumb-${burstKey}-${idx}`}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={origin}
          scale={0.001}
          castShadow
        >
          <dodecahedronGeometry args={[0.05, 0]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
