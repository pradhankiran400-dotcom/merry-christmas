"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PackagingConfig, WrappingPattern } from "@/lib/types";

function createPatternTexture(
  baseColor: string,
  pattern: WrappingPattern,
  accentColor: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalAlpha = 0.22;
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = accentColor;

  if (pattern === "polka-dots") {
    for (let y = 24; y < 256; y += 48) {
      for (let x = 24; x < 256; x += 48) {
        const offsetX = (Math.floor(y / 48) % 2) * 24;
        ctx.beginPath();
        ctx.arc((x + offsetX) % 256, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === "stripes") {
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 12, 256);
    }
  } else if (pattern === "botanical") {
    ctx.lineWidth = 3;
    for (let y = 32; y < 256; y += 64) {
      for (let x = 32; x < 256; x += 64) {
        ctx.beginPath();
        ctx.ellipse(x, y, 10, 5, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 12, y - 6, 10, 5, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function createHeartGeometry(scale = 1, depth = 0.85): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -1.1 * scale);
  s.bezierCurveTo(-1.35 * scale, -0.1 * scale, -1.35 * scale, 1.05 * scale, -0.6 * scale, 1.15 * scale);
  s.bezierCurveTo(-0.15 * scale, 1.2 * scale, 0, 0.8 * scale, 0, 0.58 * scale);
  s.bezierCurveTo(0, 0.8 * scale, 0.15 * scale, 1.2 * scale, 0.6 * scale, 1.15 * scale);
  s.bezierCurveTo(1.35 * scale, 1.05 * scale, 1.35 * scale, -0.1 * scale, 0, -1.1 * scale);
  const geom = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 3,
  });
  geom.rotateX(-Math.PI / 2);
  geom.center();
  return geom;
}

const STICKER_COLORS: Record<string, string> = {
  heart: "#E8B9B7",
  star: "#C8A45D",
  leaf: "#2D5E4B",
  sparkle: "#E5D3A7",
  flower: "#D98A88",
  wax: "#8F262C",
};

interface GiftBox3DProps {
  packaging: PackagingConfig;
  /** 0 = ribbon tied, 1 = untied & gone */
  ribbonProgress?: number;
  /** 0 = wrapped, 1 = peeled away */
  paperProgress?: number;
  /** 0 = lid closed, 1 = lid open */
  lidProgress?: number;
  /** Render the gift inside the open box */
  children?: React.ReactNode;
  onRibbonTap?: () => void;
  onBoxTap?: () => void;
}

export function GiftBox3D({
  packaging,
  ribbonProgress = 0,
  paperProgress = 0,
  lidProgress = 0,
  children,
  onRibbonTap,
  onBoxTap,
}: GiftBox3DProps) {
  const lidRef = useRef<THREE.Group>(null);
  const ribbonRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Group>(null);

  const texture = useMemo(
    () =>
      createPatternTexture(
        packaging.boxColor,
        packaging.wrappingPattern,
        packaging.ribbonColor
      ),
    [packaging.boxColor, packaging.wrappingPattern, packaging.ribbonColor]
  );

  const heartBaseGeom = useMemo(() => createHeartGeometry(0.95, 0.88), []);
  const heartLidGeom = useMemo(() => createHeartGeometry(1.01, 0.22), []);

  const dims = useMemo(() => {
    if (packaging.boxShape === "bakery-long") {
      return { w: 2.75, h: 0.82, d: 1.55 };
    }
    return { w: 2.15, h: 0.92, d: 2.15 };
  }, [packaging.boxShape]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (lidRef.current) {
      const targetY = dims.h + 0.08 + lidProgress * 1.45;
      const targetZ = -lidProgress * 1.15;
      const targetRotX = -lidProgress * 0.85;
      lidRef.current.position.y = THREE.MathUtils.lerp(
        lidRef.current.position.y,
        targetY,
        dt * 4.2
      );
      lidRef.current.position.z = THREE.MathUtils.lerp(
        lidRef.current.position.z,
        targetZ,
        dt * 4.2
      );
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetRotX,
        dt * 4.2
      );
      const s = Math.max(0.001, 1 - Math.max(0, lidProgress - 0.8) * 3.5);
      lidRef.current.scale.setScalar(lidProgress >= 0.98 ? 0.001 : s);
    }

    if (ribbonRef.current) {
      const targetY = ribbonProgress * 1.6;
      const targetScale = Math.max(0.001, 1 - ribbonProgress * 1.1);
      ribbonRef.current.position.y = THREE.MathUtils.lerp(
        ribbonRef.current.position.y,
        targetY,
        dt * 5
      );
      ribbonRef.current.rotation.y = THREE.MathUtils.lerp(
        ribbonRef.current.rotation.y,
        ribbonProgress * 1.2,
        dt * 5
      );
      ribbonRef.current.scale.setScalar(
        THREE.MathUtils.lerp(ribbonRef.current.scale.x, targetScale, dt * 5)
      );
    }

    if (paperRef.current) {
      const targetScale = Math.max(0.001, 1 - paperProgress * 1.1);
      paperRef.current.position.y = THREE.MathUtils.lerp(
        paperRef.current.position.y,
        paperProgress * 0.9,
        dt * 4.5
      );
      paperRef.current.scale.setScalar(
        THREE.MathUtils.lerp(paperRef.current.scale.x, targetScale, dt * 4.5)
      );
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Box Base */}
      <group
        position={[0, dims.h / 2, 0]}
        onClick={(e) => {
          if (onBoxTap) {
            e.stopPropagation();
            onBoxTap();
          }
        }}
      >
        {packaging.boxShape === "round" ? (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1.18, 1.16, dims.h, 40]} />
            <meshStandardMaterial
              color={packaging.boxColor}
              map={texture || undefined}
              roughness={0.72}
            />
          </mesh>
        ) : packaging.boxShape === "heart" ? (
          <mesh geometry={heartBaseGeom} castShadow receiveShadow>
            <meshStandardMaterial
              color={packaging.boxColor}
              map={texture || undefined}
              roughness={0.72}
            />
          </mesh>
        ) : (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[dims.w, dims.h, dims.d]} />
            <meshStandardMaterial
              color={packaging.boxColor}
              map={texture || undefined}
              roughness={0.72}
            />
          </mesh>
        )}

        {/* Cozy tissue lining inside top of open box */}
        <mesh position={[0, dims.h / 2 - 0.01, 0]} receiveShadow>
          {packaging.boxShape === "round" ? (
            <cylinderGeometry args={[1.08, 1.08, 0.04, 32]} />
          ) : (
            <boxGeometry args={[dims.w - 0.18, 0.04, dims.d - 0.18]} />
          )}
          <meshStandardMaterial color="#FFFDF7" roughness={0.95} />
        </mesh>
      </group>

      {/* Product inside the box */}
      {children && <group position={[0, dims.h + 0.04, 0]}>{children}</group>}

      {/* Wrapping paper translucent sleeve (peels off in Step 2 of unwrap) */}
      {paperProgress < 0.99 && (
        <group ref={paperRef} position={[0, dims.h / 2 + 0.05, 0]}>
          {packaging.boxShape === "round" ? (
            <mesh>
              <cylinderGeometry args={[1.24, 1.22, dims.h + 0.16, 40]} />
              <meshStandardMaterial
                color={packaging.boxColor}
                map={texture || undefined}
                roughness={0.82}
                transparent
                opacity={0.45 * (1 - paperProgress)}
              />
            </mesh>
          ) : (
            <mesh>
              <boxGeometry args={[dims.w + 0.12, dims.h + 0.14, dims.d + 0.12]} />
              <meshStandardMaterial
                color={packaging.boxColor}
                map={texture || undefined}
                roughness={0.82}
                transparent
                opacity={0.45 * (1 - paperProgress)}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Box Lid + Decorative Stickers */}
      <group
        ref={lidRef}
        position={[0, dims.h + 0.08, 0]}
        onClick={(e) => {
          if (onBoxTap) {
            e.stopPropagation();
            onBoxTap();
          }
        }}
      >
        {packaging.boxShape === "round" ? (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1.24, 1.24, 0.24, 40]} />
            <meshStandardMaterial
              color={packaging.boxColor}
              map={texture || undefined}
              roughness={0.68}
            />
          </mesh>
        ) : packaging.boxShape === "heart" ? (
          <mesh geometry={heartLidGeom} castShadow receiveShadow>
            <meshStandardMaterial
              color={packaging.boxColor}
              map={texture || undefined}
              roughness={0.68}
            />
          </mesh>
        ) : (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[dims.w + 0.12, 0.24, dims.d + 0.12]} />
            <meshStandardMaterial
              color={packaging.boxColor}
              map={texture || undefined}
              roughness={0.68}
            />
          </mesh>
        )}

        {/* Decorative clay stickers on lid */}
        {packaging.stickers.slice(0, 6).map((sticker, idx) => {
          const angle = (idx / Math.max(1, packaging.stickers.length)) * Math.PI * 2 + 0.5;
          const r = 0.65;
          return (
            <mesh
              key={`${sticker}-${idx}`}
              position={[Math.cos(angle) * r, 0.135, Math.sin(angle) * r]}
              rotation={[-Math.PI / 2, 0, angle]}
              castShadow
            >
              <cylinderGeometry args={[0.12, 0.12, 0.03, sticker === "star" ? 5 : 16]} />
              <meshStandardMaterial
                color={STICKER_COLORS[sticker] || "#C8A45D"}
                roughness={0.45}
              />
            </mesh>
          );
        })}
      </group>

      {/* Ribbon & Sculpted Satin Bow */}
      {ribbonProgress < 0.99 && (
        <group
          ref={ribbonRef}
          position={[0, 0, 0]}
          onClick={(e) => {
            if (onRibbonTap) {
              e.stopPropagation();
              onRibbonTap();
            }
          }}
          onPointerOver={() => {
            if (onRibbonTap) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            if (onRibbonTap) document.body.style.cursor = "auto";
          }}
        >
          {/* Cross ribbon straps */}
          <mesh position={[0, dims.h / 2 + 0.1, 0]} castShadow>
            <boxGeometry args={[0.24, dims.h + 0.26, dims.d + 0.18]} />
            <meshStandardMaterial color={packaging.ribbonColor} roughness={0.42} />
          </mesh>
          <mesh position={[0, dims.h / 2 + 0.1, 0]} castShadow>
            <boxGeometry args={[dims.w + 0.18, dims.h + 0.26, 0.24]} />
            <meshStandardMaterial color={packaging.ribbonColor} roughness={0.42} />
          </mesh>

          {/* Center knot */}
          <mesh position={[0, dims.h + 0.26, 0]} castShadow>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color={packaging.ribbonColor} roughness={0.38} />
          </mesh>
          {/* Bow loops */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.28, dims.h + 0.34, 0]}
              rotation={[0, 0, side * -0.35]}
              scale={[1.25, 0.72, 0.65]}
              castShadow
            >
              <torusGeometry args={[0.2, 0.075, 12, 24]} />
              <meshStandardMaterial color={packaging.ribbonColor} roughness={0.38} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
