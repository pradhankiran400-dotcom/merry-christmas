"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getPublicGift } from "@/lib/api";
import { PublicGift } from "@/lib/types";

const GiftReceiver = dynamic(
  () => import("@/components/receiver/GiftReceiver"),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="font-serif text-2xl text-forest/70 animate-pulse">
          Preparing your gift box…
        </p>
      </div>
    ),
  }
);

export default function GiftPage() {
  const params = useParams();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const [gift, setGift] = useState<PublicGift | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    getPublicGift(slug)
      .then((data) => {
        if (!cancelled) {
          setGift(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "We couldn't find this gift."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="font-serif text-2xl text-forest/70 animate-pulse">
          Bringing your gift to the table…
        </p>
      </div>
    );
  }

  if (error || !gift) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-blush/40 flex items-center justify-center mx-auto text-2xl">
          🎀
        </div>
        <h1 className="font-serif text-3xl text-forest">Gift Not Found</h1>
        <p className="text-sm text-forest/70">
          {error || "This gift link may be incorrect or removed by its creator."}
        </p>
        <Link
          href="/"
          className="inline-block mt-2 px-6 py-2.5 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light"
        >
          Visit MadeForYou Atelier
        </Link>
      </div>
    );
  }

  return <GiftReceiver gift={gift} />;
}
