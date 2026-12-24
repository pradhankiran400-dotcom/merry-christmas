"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CookieConfig } from "@/lib/types";
import { CookieMesh, getCookieColor } from "./CookieModels";

interface MixingBowl3DProps {
  addedIngredients: string[];
  mixProgress: number; // 0 to 1
  isMixing: boolean;
  cookieType: CookieConfig["cookieType"];
}

export function MixingBowl3D({
  addedIngredients,
  mixProgress,
  isMixing,
  cookieType,
}: MixingBowl3DProps) {
  const whiskRef = useRef<THREE.Group>(null);
  const doughRef = useRef<THREE.Mesh>(null);
  const spinAngle = useRef(0);

  const doughColor = useMemo(() => {
    const base = new THREE.Color("#F4EFE6");
    const target = new THREE.Color(getCookieColor(cookieType, 0.12));
    return "#" + base.lerp(target, Math.max(0.15, mixProgress)).getHexString();
  }, [cookieType, mixProgress]);

  useFrame((_, delta) => {
    if (isMixing) {
      spinAngle.current += delta * 6.5;
    } else {
      spinAngle.current += delta * 0.25;
    }
    if (whiskRef.current) {
      const radius = isMixing ? 0.34 : 0.18;
      whiskRef.current.position.x = Math.cos(spinAngle.current) * radius;
      whiskRef.current.position.z = Math.sin(spinAngle.current) * radius;
      whiskRef.current.position.y = isMixing ? 0.72 : 1.05;
      whiskRef.current.rotation.z = Math.sin(spinAngle.current) * 0.24;
      whiskRef.current.rotation.y = -spinAngle.current * 1.4;
    }
    if (doughRef.current && isMixing) {
      doughRef.current.rotation.y += delta * 2.8;
    }
  });

  const bowlGeom = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.75, 0.02),
      new THREE.Vector2(1.05, 0.28),
      new THREE.Vector2(1.22, 0.85),
      new THREE.Vector2(1.26, 1.05),
      new THREE.Vector2(1.14, 1.05),
      new THREE.Vector2(1.06, 0.8),
      new THREE.Vector2(0.86, 0.28),
      new THREE.Vector2(0.65, 0.14),
      new THREE.Vector2(0.0, 0.12),
    ];
    return new THREE.LatheGeometry(pts, 40);
  }, []);

  const hasFlour = addedIngredients.includes("flour");
  const hasButter = addedIngredients.includes("butter");
  const hasSugar = addedIngredients.includes("sugar");
  const hasEgg = addedIngredients.includes("egg");
  const hasFlavor = addedIngredients.includes("flavor");

  return (
    <group position={[0, 0, 0]}>
      {/* Warm wooden tabletop disk */}
      <mesh position={[0, -0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.55, 0.16, 48]} />
        <meshStandardMaterial color="#DFCBB2" roughness={0.85} />
      </mesh>

      {/* Ceramic clay mixing bowl */}
      <mesh geometry={bowlGeom} castShadow receiveShadow>
        <meshStandardMaterial color="#FBF7EF" roughness={0.55} metalness={0.04} />
      </mesh>
      {/* Sage green rim stripe */}
      <mesh position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.032, 12, 48]} />
        <meshStandardMaterial color="#204537" roughness={0.45} />
      </mesh>

      {/* Unmixed ingredients visible before blending */}
      {mixProgress < 0.7 && (
        <group position={[0, 0.22, 0]} scale={1 - mixProgress * 0.7}>
          {hasFlour && (
            <mesh position={[-0.25, 0.12, -0.15]} castShadow>
              <sphereGeometry args={[0.42, 20, 16]} />
              <meshStandardMaterial color="#FBF8F1" roughness={0.95} />
            </mesh>
          )}
          {hasButter && (
            <mesh position={[0.28, 0.16, 0.18]} rotation={[0.2, 0.5, 0.1]} castShadow>
              <boxGeometry args={[0.36, 0.24, 0.28]} />
              <meshStandardMaterial color="#F3D67A" roughness={0.55} />
            </mesh>
          )}
          {hasSugar && (
            <mesh position={[0.24, 0.1, -0.25]} castShadow>
              <coneGeometry args={[0.34, 0.26, 20]} />
              <meshStandardMaterial color="#DFB887" roughness={0.9} />
            </mesh>
          )}
          {hasEgg && (
            <group position={[-0.22, 0.15, 0.26]}>
              <mesh scale={[1.2, 0.3, 1.2]}>
                <sphereGeometry args={[0.22, 16, 12]} />
                <meshStandardMaterial
                  color="#FFF9EB"
                  roughness={0.2}
                  transparent
                  opacity={0.85}
                />
              </mesh>
              <mesh position={[0, 0.06, 0]}>
                <sphereGeometry args={[0.13, 16, 16]} />
                <meshStandardMaterial color="#F2A93B" roughness={0.25} />
              </mesh>
            </group>
          )}
          {hasFlavor && (
            <group position={[0, 0.22, 0]}>
              {[
                [-0.18, 0.08, 0.05],
                [0.12, 0.1, -0.08],
                [0.02, 0.12, 0.16],
                [-0.08, 0.09, -0.16],
                [0.2, 0.07, 0.08],
              ].map(([x, y, z], i) => (
                <mesh key={i} position={[x, y, z]} castShadow>
                  <dodecahedronGeometry args={[0.075, 1]} />
                  <meshStandardMaterial
                    color={cookieType === "red-velvet" ? "#9E2A2F" : "#4A2C1D"}
                    roughness={0.5}
                  />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* Blended dough mound */}
      {addedIngredients.length > 0 && (
        <mesh
          ref={doughRef}
          position={[0, 0.2 + mixProgress * 0.18, 0]}
          scale={[
            0.5 + mixProgress * 0.45,
            0.25 + mixProgress * 0.34,
            0.5 + mixProgress * 0.45,
          ]}
          castShadow
          receiveShadow
        >
          <sphereGeometry args={[0.92, 28, 22]} />
          <meshStandardMaterial color={doughColor} roughness={0.82} />
        </mesh>
      )}

      {/* Animated Whisk */}
      <group ref={whiskRef} position={[0.18, 1.05, 0]}>
        {/* Wooden handle */}
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.065, 0.085, 0.85, 16]} />
          <meshStandardMaterial color="#8C5D3C" roughness={0.65} />
        </mesh>
        {/* Brass collar */}
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 16]} />
          <meshStandardMaterial color="#C8A45D" roughness={0.35} metalness={0.5} />
        </mesh>
        {/* Wire whisk loops */}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[0, 0.16, 0]}
            rotation={[0, (i * Math.PI) / 4, 0]}
            scale={[0.55, 1, 0.55]}
          >
            <torusGeometry args={[0.28, 0.015, 8, 24]} />
            <meshStandardMaterial color="#B5AEA3" roughness={0.3} metalness={0.7} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function getTrayPositions(count: number): Array<[number, number, number]> {
  const presets: Record<number, Array<[number, number, number]>> = {
    1: [[0, 0.12, 0]],
    2: [
      [-0.68, 0.12, 0],
      [0.68, 0.12, 0],
    ],
    3: [
      [-0.75, 0.12, 0.35],
      [0.75, 0.12, 0.35],
      [0, 0.12, -0.5],
    ],
    4: [
      [-0.65, 0.12, -0.52],
      [0.65, 0.12, -0.52],
      [-0.65, 0.12, 0.52],
      [0.65, 0.12, 0.52],
    ],
    6: [
      [-0.92, 0.12, -0.52],
      [0, 0.12, -0.52],
      [0.92, 0.12, -0.52],
      [-0.92, 0.12, 0.52],
      [0, 0.12, 0.52],
      [0.92, 0.12, 0.52],
    ],
  };
  return presets[count] || presets[4];
}

export function BakingTray3D({
  config,
  position = [0, 0, 0],
  scale = 1,
}: {
  config: CookieConfig;
  position?: [number, number, number];
  scale?: number;
}) {
  const spots = useMemo(
    () => getTrayPositions(config.cookieCount),
    [config.cookieCount]
  );

  return (
    <group position={position} scale={scale}>
      {/* Dark warm baking sheet */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.09, 2.2]} />
        <meshStandardMaterial color="#4A4643" roughness={0.5} metalness={0.35} />
      </mesh>
      {/* Parchment paper liner */}
      <mesh position={[0, 0.052, 0]} receiveShadow>
        <boxGeometry args={[2.86, 0.015, 1.98]} />
        <meshStandardMaterial color="#F7F1E1" roughness={0.92} />
      </mesh>
      {/* Cookies */}
      {spots.map((pos, idx) => (
        <CookieMesh
          key={idx}
          config={config}
          position={pos}
          rotation={[0, (idx * 0.7) % Math.PI, 0]}
          scale={0.82}
        />
      ))}
    </group>
  );
}

interface Oven3DProps {
  config: CookieConfig;
  doorOpen: boolean;
  trayInside: boolean;
  isBaking: boolean;
}

export function Oven3D({ config, doorOpen, trayInside, isBaking }: Oven3DProps) {
  const doorPivotRef = useRef<THREE.Group>(null);
  const trayRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (doorPivotRef.current) {
      const targetRot = doorOpen ? Math.PI * 0.44 : 0;
      doorPivotRef.current.rotation.x = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.x,
        targetRot,
        dt * 5
      );
    }
    if (trayRef.current) {
      const targetZ = trayInside ? 0.05 : 2.15;
      const targetY = trayInside ? 0.92 : 0.65;
      trayRef.current.position.z = THREE.MathUtils.lerp(
        trayRef.current.position.z,
        targetZ,
        dt * 4.5
      );
      trayRef.current.position.y = THREE.MathUtils.lerp(
        trayRef.current.position.y,
        targetY,
        dt * 4.5
      );
    }
    if (glowRef.current) {
      const pulse = isBaking
        ? 2.2 + Math.sin(state.clock.elapsedTime * 5) * 0.45
        : 0.35;
      glowRef.current.intensity = THREE.MathUtils.lerp(
        glowRef.current.intensity,
        pulse,
        dt * 4
      );
    }
  });

  return (
    <group position={[0, 0, -0.35]}>
      {/* Oven body outer shell - cozy forest green retro enamel */}
      {/* Back wall */}
      <mesh position={[0, 1.15, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 2.3, 0.25]} />
        <meshStandardMaterial color="#204537" roughness={0.48} />
      </mesh>
      {/* Left wall */}
      <mesh position={[-1.33, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 2.3, 2.1]} />
        <meshStandardMaterial color="#204537" roughness={0.48} />
      </mesh>
      {/* Right wall */}
      <mesh position={[1.33, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.25, 2.3, 2.1]} />
        <meshStandardMaterial color="#204537" roughness={0.48} />
      </mesh>
      {/* Bottom base */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 0.32, 2.1]} />
        <meshStandardMaterial color="#204537" roughness={0.48} />
      </mesh>
      {/* Top control panel */}
      <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.9, 0.46, 2.1]} />
        <meshStandardMaterial color="#204537" roughness={0.45} />
      </mesh>

      {/* Brass control knobs */}
      {[-0.85, -0.35, 0.35, 0.85].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, 2.1, 1.09]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.09, 0.1, 0.1, 20]} />
          <meshStandardMaterial color="#C8A45D" roughness={0.3} metalness={0.6} />
        </mesh>
      ))}

      {/* Warm interior cavity glow */}
      <pointLight
        ref={glowRef}
        position={[0, 1.45, 0]}
        color={isBaking ? "#FF9442" : "#FFE4B5"}
        intensity={0.4}
        distance={5}
      />

      {/* Interior rack */}
      <mesh position={[0, 0.86, 0]}>
        <boxGeometry args={[2.35, 0.04, 1.75]} />
        <meshStandardMaterial color="#9E978E" roughness={0.4} metalness={0.65} />
      </mesh>

      {/* Animated Baking Tray */}
      <group ref={trayRef} position={[0, 0.65, 2.15]}>
        <BakingTray3D config={config} scale={0.74} />
      </group>

      {/* Hinged Oven Door */}
      <group ref={doorPivotRef} position={[0, 0.34, 1.04]}>
        {/* Door frame */}
        <mesh position={[0, 0.74, 0]} castShadow>
          <boxGeometry args={[2.56, 1.48, 0.09]} />
          <meshStandardMaterial
            color="#F5F2E9"
            roughness={0.5}
            transparent
            opacity={0.32}
          />
        </mesh>
        {/* Solid border bars */}
        <mesh position={[0, 1.42, 0.02]}>
          <boxGeometry args={[2.6, 0.14, 0.1]} />
          <meshStandardMaterial color="#1A3A2E" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.06, 0.02]}>
          <boxGeometry args={[2.6, 0.14, 0.1]} />
          <meshStandardMaterial color="#1A3A2E" roughness={0.45} />
        </mesh>
        <mesh position={[-1.24, 0.74, 0.02]}>
          <boxGeometry args={[0.14, 1.48, 0.1]} />
          <meshStandardMaterial color="#1A3A2E" roughness={0.45} />
        </mesh>
        <mesh position={[1.24, 0.74, 0.02]}>
          <boxGeometry args={[0.14, 1.48, 0.1]} />
          <meshStandardMaterial color="#1A3A2E" roughness={0.45} />
        </mesh>
        {/* Brass door handle */}
        <mesh position={[0, 1.32, 0.16]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.55, 16]} />
          <meshStandardMaterial color="#C8A45D" roughness={0.28} metalness={0.65} />
        </mesh>
      </group>
    </group>
  );
}
