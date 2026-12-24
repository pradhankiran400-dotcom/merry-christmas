"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CookieMesh } from "./CookieModels";
import { GiftBox3D } from "./GiftBox3D";
import { DEFAULT_COOKIE_CONFIG, DEFAULT_PACKAGING } from "@/lib/types";
import { usePreferences } from "@/lib/preferences";

export function HeroDiorama() {
  const groupRef = useRef<THREE.Group>(null);
  const { reducedMotion } = usePreferences();

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.28;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.06;
  });

  return (
    <group ref={groupRef} position={[0, -0.35, 0]}>
      {/* Warm circular pedestal */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.35, 2.45, 0.16, 48]} />
        <meshStandardMaterial color="#EAE4D3" roughness={0.9} />
      </mesh>

      {/* Open Cozy Gift Box displaying fresh artisan cookies */}
      <GiftBox3D
        packaging={{
          ...DEFAULT_PACKAGING,
          boxColor: "#FBF7EF",
          ribbonColor: "#204537",
          wrappingPattern: "polka-dots",
        }}
        ribbonProgress={1}
        paperProgress={1}
        lidProgress={0.82}
      >
        <CookieMesh
          config={{
            ...DEFAULT_COOKIE_CONFIG,
            toppings: {
              chocolateChips: true,
              sprinkles: false,
              nuts: true,
              drizzle: true,
              drizzleColor: "#4E3222",
            },
          }}
          position={[-0.42, 0.14, -0.36]}
          scale={0.78}
        />
        <CookieMesh
          config={{
            ...DEFAULT_COOKIE_CONFIG,
            cookieType: "red-velvet",
            shape: "heart",
            toppings: {
              chocolateChips: true,
              sprinkles: true,
              nuts: false,
              drizzle: false,
              drizzleColor: "#FFFDF7",
            },
          }}
          position={[0.42, 0.14, -0.34]}
          rotation={[0, 0.3, 0]}
          scale={0.78}
        />
        <CookieMesh
          config={{
            ...DEFAULT_COOKIE_CONFIG,
            cookieType: "double-chocolate",
            shape: "round",
            toppings: {
              chocolateChips: true,
              sprinkles: false,
              nuts: false,
              drizzle: true,
              drizzleColor: "#E8B9B7",
            },
          }}
          position={[-0.4, 0.14, 0.4]}
          rotation={[0, 1.1, 0]}
          scale={0.78}
        />
        <CookieMesh
          config={{
            ...DEFAULT_COOKIE_CONFIG,
            cookieType: "butter",
            shape: "flower",
            toppings: {
              chocolateChips: false,
              sprinkles: true,
              nuts: false,
              drizzle: false,
              drizzleColor: "#C8A45D",
            },
          }}
          position={[0.42, 0.14, 0.4]}
          rotation={[0, -0.5, 0]}
          scale={0.78}
        />
      </GiftBox3D>
    </group>
  );
}
