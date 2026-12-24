import {
  GiftCreatePayload,
  GiftCreateResponse,
  PackagingConfig,
  PublicGift,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // ignore json parse errors
    }
    throw new Error(message);
  }

  return res.json();
}

export async function createGift(
  payload: GiftCreatePayload,
  authToken?: string | null
): Promise<GiftCreateResponse> {
  return request<GiftCreateResponse>("/api/gifts", {
    method: "POST",
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    body: JSON.stringify(payload),
  });
}

export async function getPublicGift(slug: string): Promise<PublicGift> {
  return request<PublicGift>(`/api/gifts/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
}

export async function verifyGiftOwner(
  publicSlug: string,
  ownerAccessCode: string
): Promise<PublicGift> {
  return request<PublicGift>("/api/gifts/owner/verify", {
    method: "POST",
    body: JSON.stringify({
      public_slug: publicSlug,
      owner_access_code: ownerAccessCode,
    }),
  });
}

export async function updateGift(
  publicSlug: string,
  ownerAccessCode: string,
  updates: {
    sender_name?: string;
    recipient_name?: string;
    note?: string;
    packaging_config?: PackagingConfig;
  }
): Promise<PublicGift> {
  return request<PublicGift>(`/api/gifts/${encodeURIComponent(publicSlug)}`, {
    method: "PATCH",
    body: JSON.stringify({
      owner_access_code: ownerAccessCode,
      ...updates,
    }),
  });
}

export async function deleteGift(
  publicSlug: string,
  ownerAccessCode: string
): Promise<{ deleted: boolean; public_slug: string }> {
  return request<{ deleted: boolean; public_slug: string }>(
    `/api/gifts/${encodeURIComponent(publicSlug)}`,
    {
      method: "DELETE",
      body: JSON.stringify({ owner_access_code: ownerAccessCode }),
    }
  );
}

export async function registerAccount(
  email: string,
  displayName: string,
  password: string
): Promise<{ token: string; user_id: string; email: string; display_name: string }> {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, display_name: displayName, password }),
  });
}

export async function loginAccount(
  email: string,
  password: string
): Promise<{ token: string; user_id: string; email: string; display_name: string }> {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function getMyGifts(token: string): Promise<PublicGift[]> {
  return request("/api/auth/my-gifts", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
