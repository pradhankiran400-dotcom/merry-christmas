"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, KeyRound, Lock, Send } from "lucide-react";
import { createGift } from "@/lib/api";
import {
  GiftCreateResponse,
  PackagingConfig,
  ProductType,
} from "@/lib/types";
import { soundFX } from "@/lib/audio";

interface ShareStepProps {
  productType: ProductType;
  productConfig: Record<string, unknown>;
  packaging: PackagingConfig;
}

export function ShareStep({
  productType,
  productConfig,
  packaging,
}: ShareStepProps) {
  const [senderName, setSenderName] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<GiftCreateResponse | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const shareUrl =
    created && typeof window !== "undefined"
      ? `${window.location.origin}/gift/${created.public_slug}`
      : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim()) {
      setError("Please add your name so your friend knows who made this.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("mfy_auth_token")
          : null;
      const res = await createGift(
        {
          product_type: productType,
          sender_name: senderName.trim(),
          recipient_name: recipientName.trim() || undefined,
          note: note.trim() || undefined,
          product_config: productConfig,
          packaging_config: packaging,
        },
        token
      );
      soundFX.playBoxOpen();
      setCreated(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save your gift right now. Make sure the backend API is running."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = async (text: string, which: "url" | "code") => {
    try {
      await navigator.clipboard.writeText(text);
      soundFX.playClick();
      if (which === "url") {
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2000);
      } else {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
    } catch {
      // Fallback ignored
    }
  };

  if (created) {
    return (
      <div className="space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest/10 text-forest text-xs font-medium">
          <Check className="w-3.5 h-3.5" />
          Gift sealed &amp; ready to share
        </div>

        <div>
          <h3 className="font-serif text-3xl text-forest font-medium">
            Your gift is wrapped
          </h3>
          <p className="text-sm text-forest/70 mt-1">
            Send this private link to {created.recipient_name || "your friend"}.
            No signup needed, no tracking.
          </p>
        </div>

        {/* Shareable URL */}
        <div className="rounded-2xl bg-ivory border border-forest/15 p-4 space-y-2.5">
          <label className="text-xs uppercase tracking-wider text-forest/60 font-medium">
            Shareable Gift Link
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="flex-1 bg-ivory-dark/60 border border-forest/10 rounded-xl px-3 py-2 text-xs text-forest font-mono"
            />
            <button
              type="button"
              onClick={() => copyText(shareUrl, "url")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest text-ivory text-xs font-medium hover:bg-forest-light transition-colors"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy
                </>
              )}
            </button>
          </div>
          <Link
            href={`/gift/${created.public_slug}`}
            onClick={() => soundFX.playClick()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-chocolate hover:text-chocolate-dark pt-1"
          >
            Open receiver experience now
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Owner Access Code */}
        <div className="rounded-2xl bg-blush-soft/45 border border-blush p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-forest">
            <KeyRound className="w-4 h-4 text-chocolate" />
            Private Owner Access Code (shown once)
          </div>
          <p className="text-xs text-forest/70 leading-relaxed">
            Save this code to edit or delete your gift later. We store only a
            one-way cryptographic hash.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <code className="flex-1 bg-ivory border border-forest/15 rounded-xl px-3 py-2 text-sm font-mono font-semibold text-forest tracking-wider">
              {created.owner_access_code}
            </code>
            <button
              type="button"
              onClick={() => copyText(created.owner_access_code, "code")}
              className="px-3 py-2 rounded-xl border border-forest/20 bg-ivory hover:bg-ivory-dark text-xs font-medium text-forest"
            >
              {copiedCode ? "Copied" : "Copy"}
            </button>
          </div>
          <Link
            href={`/manage?slug=${created.public_slug}`}
            className="inline-block text-xs text-forest/75 underline hover:text-forest pt-1"
          >
            Manage or delete this gift →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h3 className="font-serif text-2xl text-forest font-medium">
          Sign &amp; Seal Your Gift
        </h3>
        <p className="text-xs text-forest/65 mt-0.5">
          Generates a private shareable link and a secure owner code.
        </p>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-forest/65 font-medium mb-1.5">
          Your Name *
        </label>
        <input
          type="text"
          required
          maxLength={80}
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder="e.g., Maya"
          className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-forest/65 font-medium mb-1.5">
          Friend&apos;s Name (optional)
        </label>
        <input
          type="text"
          maxLength={80}
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="e.g., Leo"
          className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-forest/65 font-medium mb-1.5">
          Short Gift Tag Note (optional)
        </label>
        <textarea
          rows={2}
          maxLength={280}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Baked fresh for you today."
          className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest placeholder:text-forest/40 focus:outline-none focus:border-forest resize-none"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light disabled:opacity-60 transition-colors shadow-cozy"
      >
        <Send className="w-4 h-4" />
        {submitting ? "Sealing your 3D gift…" : "Create Shareable Gift Link"}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-forest/60">
        <Lock className="w-3 h-3" />
        Privacy-first: zero recipient tracking or read receipts.
      </p>
    </form>
  );
}
