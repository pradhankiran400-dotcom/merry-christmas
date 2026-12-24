"use client";

import React from "react";
import { SceneWrapper } from "./SceneWrapper";
import { HeroDiorama } from "./HeroDiorama";

export default function LandingHeroCanvas() {
  return (
    <SceneWrapper
      cameraPosition={[0, 3.6, 5.1]}
      cameraTarget={[0, 0.25, 0]}
      enableOrbit
      autoRotate
      minDistance={3.2}
      maxDistance={7.5}
      fallbackTitle="Handcrafted 3D Keepsakes"
      fallbackSubtitle="Craft cookies, bouquets, coffee, cakes, and more."
    >
      <HeroDiorama />
    </SceneWrapper>
  );
}
