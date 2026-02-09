"use client";

import { ShareTokenPayload } from "./types";

/**
 * Simple token for Phase 1 validation:
 * base64url(JSON). Not cryptographically signed.
 * Later: server + signed tokens.
 */

function base64UrlEncode(input: string) {
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(input: string) {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  return atob(padded);
}

export function makeShareToken(payload: ShareTokenPayload): string {
  return base64UrlEncode(JSON.stringify(payload));
}

export function parseShareToken(token: string): ShareTokenPayload | null {
  try {
    const json = base64UrlDecode(token);
    const obj = JSON.parse(json) as ShareTokenPayload;
    if (!obj?.assetId) return null;
    if (obj.event !== "start" && obj.event !== "return") return null;
    return obj;
  } catch {
    return null;
  }
}

