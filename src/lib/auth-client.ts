"use client";

import { createAuthClient } from "better-auth/react";

const USE_DIRECT_API = process.env.NEXT_PUBLIC_USE_DIRECT_API === "true";
const DIRECT_API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

function getAuthBaseUrl(): string {
  if (typeof window !== "undefined" && !USE_DIRECT_API) {
    return `${window.location.origin}/api/auth`;
  }
  return `${DIRECT_API_URL}/api/auth`;
}

export const authClient = createAuthClient({
  baseURL: getAuthBaseUrl(),
  fetchOptions: {
    credentials: "include",
  },
});
