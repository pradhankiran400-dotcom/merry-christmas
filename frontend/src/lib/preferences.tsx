"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { soundFX } from "./audio";

interface PreferencesContextValue {
  soundEnabled: boolean;
  toggleSound: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  soundEnabled: true,
  toggleSound: () => {},
  reducedMotion: false,
  toggleReducedMotion: () => {},
});

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const savedSound = localStorage.getItem("mfy_sound");
      if (savedSound !== null) {
        const val = savedSound === "true";
        setSoundEnabled(val);
        soundFX.setEnabled(val);
      }
      const savedMotion = localStorage.getItem("mfy_reduced_motion");
      if (savedMotion !== null) {
        setReducedMotion(savedMotion === "true");
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setReducedMotion(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.setEnabled(next);
      try {
        localStorage.setItem("mfy_sound", String(next));
      } catch {}
      if (next) soundFX.playClick();
      return next;
    });
  };

  const toggleReducedMotion = () => {
    setReducedMotion((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("mfy_reduced_motion", String(next));
      } catch {}
      return next;
    });
  };

  return (
    <PreferencesContext.Provider
      value={{ soundEnabled, toggleSound, reducedMotion, toggleReducedMotion }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
