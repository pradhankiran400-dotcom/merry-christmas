import React from "react";
import dynamic from "next/dynamic";

const CookieStudio = dynamic(
  () => import("@/components/craft/CookieStudio"),
  {
    loading: () => (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="font-serif text-2xl text-forest/70 animate-pulse">
          Preheating the cookie atelier…
        </p>
      </div>
    ),
  }
);

export default function CraftCookiesPage() {
  return <CookieStudio />;
}
