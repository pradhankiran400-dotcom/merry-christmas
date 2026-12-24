"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { usePreferences } from "@/lib/preferences";

interface CameraRigProps {
  position: [number, number, number];
  target: [number, number, number];
  reducedMotion: boolean;
}

function CameraRig({ position, target, reducedMotion }: CameraRigProps) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...position));
  const desiredTarget = useRef(new THREE.Vector3(...target));

  useEffect(() => {
    desiredPos.current.set(...position);
    desiredTarget.current.set(...target);
  }, [position, target]);

  useFrame((_, delta) => {
    const step = reducedMotion ? 1 : Math.min(1, delta * 3.5);
    camera.position.lerp(desiredPos.current, step);
    camera.lookAt(desiredTarget.current);
  });

  return null;
}

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

interface SceneWrapperProps {
  children: React.ReactNode;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  enableOrbit?: boolean;
  autoRotate?: boolean;
  minDistance?: number;
  maxDistance?: number;
  maxPolarAngle?: number;
  lockCameraRig?: boolean;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export function SceneWrapper({
  children,
  cameraPosition = [0, 3.4, 5.2],
  cameraTarget = [0, 0.3, 0],
  enableOrbit = true,
  autoRotate = false,
  minDistance = 2.2,
  maxDistance = 9,
  maxPolarAngle = Math.PI / 2.1,
  lockCameraRig = false,
  className = "w-full h-full",
  fallbackTitle = "Cozy 3D Studio",
  fallbackSubtitle = "Interactive 3D preview is unavailable on this device. All gift options still work below.",
}: SceneWrapperProps) {
  const { reducedMotion } = usePreferences();
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(supportsWebGL());
  }, []);

  if (!webglOk) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center rounded-3xl bg-ivory-dark/70 border border-forest/10 p-8 text-center`}
      >
        <div className="w-16 h-16 rounded-full bg-blush/50 flex items-center justify-center mb-4 text-2xl">
          🎁
        </div>
        <p className="font-serif text-2xl text-forest">{fallbackTitle}</p>
        <p className="text-sm text-forest/70 mt-2 max-w-xs">{fallbackSubtitle}</p>
      </div>
    );
  }

  return (
    <div className={`${className} relative select-none`}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov: 40, near: 0.1, far: 60 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={["#F5F2E9"]} />
        <fog attach="fog" args={["#F5F2E9", 14, 28]} />

        {/* Cozy studio lighting */}
        <hemisphereLight args={["#FFFDF7", "#E6D9C7", 0.9]} />
        <directionalLight
          position={[4.5, 7.5, 5.5]}
          intensity={1.35}
          color="#FFF5E4"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={22}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
          shadow-bias={-0.0005}
        />
        <directionalLight
          position={[-5, 3.5, -3.5]}
          intensity={0.45}
          color="#F3D9D7"
        />
        <pointLight position={[0, 3, 2]} intensity={0.25} color="#FFE9C7" />

        <Suspense fallback={null}>
          {children}
          <ContactShadows
            position={[0, -0.02, 0]}
            opacity={0.32}
            scale={12}
            blur={2.4}
            far={4.5}
            color="#4E3222"
          />
          <Environment preset="apartment" environmentIntensity={0.28} />
        </Suspense>

        {lockCameraRig && (
          <CameraRig
            position={cameraPosition}
            target={cameraTarget}
            reducedMotion={reducedMotion}
          />
        )}

        {enableOrbit && !lockCameraRig && (
          <OrbitControls
            makeDefault
            target={cameraTarget}
            enablePan={false}
            enableDamping
            dampingFactor={0.07}
            minDistance={minDistance}
            maxDistance={maxDistance}
            maxPolarAngle={maxPolarAngle}
            autoRotate={autoRotate && !reducedMotion}
            autoRotateSpeed={0.8}
          />
        )}
      </Canvas>
    </div>
  );
}
