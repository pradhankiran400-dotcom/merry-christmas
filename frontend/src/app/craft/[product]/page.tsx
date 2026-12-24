import React from "react";
import dynamic from "next/dynamic";
import { notFound, redirect } from "next/navigation";
import { PRODUCT_CATALOG, ProductType } from "@/lib/types";

const ProductStudio = dynamic(
  () => import("@/components/craft/ProductStudio"),
  {
    loading: () => (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="font-serif text-2xl text-forest/70 animate-pulse">
          Preparing your 3D atelier…
        </p>
      </div>
    ),
  }
);

export default async function CraftProductPage({
  params,
}: {
  params: Promise<{ product: string }>;
}) {
  const { product } = await params;
  if (product === "cookies") {
    redirect("/craft/cookies");
  }
  const valid = PRODUCT_CATALOG.some((p) => p.id === product);
  if (!valid) {
    notFound();
  }
  return <ProductStudio product={product as ProductType} />;
}
