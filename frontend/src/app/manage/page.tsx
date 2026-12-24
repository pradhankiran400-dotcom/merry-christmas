"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, ExternalLink, KeyRound, Trash2, User } from "lucide-react";
import {
  deleteGift,
  getMyGifts,
  loginAccount,
  registerAccount,
  updateGift,
  verifyGiftOwner,
} from "@/lib/api";
import { PublicGift } from "@/lib/types";
import { soundFX } from "@/lib/audio";

function ManageGiftContent() {
  const searchParams = useSearchParams();
  const [slug, setSlug] = useState(searchParams.get("slug") || "");
  const [code, setCode] = useState("");
  const [gift, setGift] = useState<PublicGift | null>(null);
  const [senderName, setSenderName] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [note, setNote] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Optional creator account section
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [authUser, setAuthUser] = useState<string | null>(null);
  const [savedGifts, setSavedGifts] = useState<PublicGift[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setStatusMsg(null);
    try {
      const found = await verifyGiftOwner(slug, code);
      soundFX.playClick();
      setGift(found);
      setSenderName(found.sender_name);
      setRecipientName(found.recipient_name || "");
      setNote(found.note || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gift) return;
    setLoading(true);
    setError(null);
    setStatusMsg(null);
    try {
      const updated = await updateGift(gift.public_slug, code, {
        sender_name: senderName,
        recipient_name: recipientName,
        note,
      });
      soundFX.playClick();
      setGift(updated);
      setStatusMsg("Gift details updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update gift.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!gift) return;
    setLoading(true);
    setError(null);
    try {
      await deleteGift(gift.public_slug, code);
      soundFX.playClick();
      setGift(null);
      setStatusMsg("Gift permanently deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete gift.");
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res =
        authMode === "register"
          ? await registerAccount(email, displayName, password)
          : await loginAccount(email, password);
      localStorage.setItem("mfy_auth_token", res.token);
      setAuthUser(res.display_name);
      const list = await getMyGifts(res.token);
      setSavedGifts(list);
      soundFX.playClick();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-chocolate/80 font-medium">
          Owner Access
        </p>
        <h1 className="font-serif text-4xl text-forest font-medium mt-1">
          Manage Your Gift
        </h1>
        <p className="text-sm text-forest/70 mt-1">
          Use your private Owner Access Code to edit or permanently delete a
          gift — no account required.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Owner Code Lookup */}
        <div className="rounded-3xl bg-ivory-dark/55 border border-forest/10 p-6 space-y-5 shadow-cozy">
          <div className="flex items-center gap-2 text-forest font-medium">
            <KeyRound className="w-4 h-4 text-chocolate" />
            <span>Unlock with Owner Access Code</span>
          </div>

          <form onSubmit={handleVerify} className="space-y-3.5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-forest/65 font-medium mb-1">
                Gift Link or Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g., x9K2pQ8mL4nR or full URL"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-forest/65 font-medium mb-1">
                Owner Access Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="MFY-XXXX-XXXX-XXXX"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm font-mono text-forest"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-forest text-ivory text-sm font-medium hover:bg-forest-light disabled:opacity-60"
            >
              {loading ? "Verifying…" : "Unlock Gift"}
            </button>
          </form>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="rounded-xl bg-forest/10 px-3.5 py-2.5 text-xs text-forest inline-flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              {statusMsg}
            </div>
          )}

          {gift && (
            <form
              onSubmit={handleUpdate}
              className="pt-4 border-t border-forest/10 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-chocolate">
                  Editing {gift.product_type}
                </span>
                <Link
                  href={`/gift/${gift.public_slug}`}
                  className="inline-flex items-center gap-1 text-xs text-forest underline"
                >
                  View Gift <ExternalLink className="w-3 h-3" />
                </Link>
              </div>

              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Sender Name"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3 py-2 text-sm text-forest"
              />
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Recipient Name"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3 py-2 text-sm text-forest"
              />
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Gift tag note"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3 py-2 text-sm text-forest resize-none"
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-full bg-forest text-ivory text-xs font-medium hover:bg-forest-light"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-red-300 text-red-700 hover:bg-red-50 text-xs font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Optional Creator Account */}
        <div className="rounded-3xl bg-ivory-dark/45 border border-forest/10 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-forest font-medium">
              <User className="w-4 h-4 text-chocolate" />
              <span>Optional Creator Account</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setAuthMode((m) => (m === "register" ? "login" : "register"))
              }
              className="text-xs text-forest/70 underline hover:text-forest"
            >
              {authMode === "register" ? "Have an account?" : "Create one"}
            </button>
          </div>

          <p className="text-xs text-forest/70 leading-relaxed">
            Completely optional. Sign in if you want newly crafted gifts linked
            to one cozy drawer.
          </p>

          {authUser ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-forest">
                Signed in as {authUser}
              </p>
              {savedGifts.length === 0 ? (
                <p className="text-xs text-forest/65">
                  No gifts linked to your account yet. Craft a gift while signed
                  in and it will appear here.
                </p>
              ) : (
                <ul className="space-y-2">
                  {savedGifts.map((g) => (
                    <li
                      key={g.public_slug}
                      className="flex items-center justify-between rounded-xl bg-ivory border border-forest/10 px-3.5 py-2.5 text-xs"
                    >
                      <span className="capitalize font-medium text-forest">
                        {g.product_type} for {g.recipient_name || "a friend"}
                      </span>
                      <Link
                        href={`/gift/${g.public_slug}`}
                        className="text-chocolate underline"
                      >
                        Open
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <form onSubmit={handleAuth} className="space-y-3">
              {authMode === "register" && (
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest"
              />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 8 chars)"
                className="w-full rounded-xl bg-ivory border border-forest/20 px-3.5 py-2.5 text-sm text-forest"
              />
              {authError && (
                <p className="text-xs text-red-700">{authError}</p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-full border border-forest bg-ivory hover:bg-forest hover:text-ivory text-forest text-sm font-medium transition-colors"
              >
                {authMode === "register" ? "Create Optional Account" : "Sign In"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ManagePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-forest/70 font-serif text-xl">
          Loading…
        </div>
      }
    >
      <ManageGiftContent />
    </Suspense>
  );
}
