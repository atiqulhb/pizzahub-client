const USE_DIRECT_API = process.env.NEXT_PUBLIC_USE_DIRECT_API === "true";
const DIRECT_API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return DIRECT_API_URL;
  }
  return USE_DIRECT_API ? DIRECT_API_URL : "";
}

const TOKEN_STORAGE_KEY = "pizzahub_jwt_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  skipAuthHeader?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, token, skipAuthHeader, headers, ...rest } = options;
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const finalHeaders = new Headers(headers);

  if (!isFormData && body !== undefined && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }

  if (!skipAuthHeader) {
    const authToken = token ?? getStoredToken();
    if (authToken) {
      finalHeaders.set("Authorization", `Bearer ${authToken}`);
    }
  }

  const response = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    credentials: "include",
    body: isFormData
      ? body
      : body !== undefined
        ? JSON.stringify(body)
        : undefined,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      payload?.message ||
      (response.status === 401
        ? "Please sign in to continue."
        : response.status === 403
          ? "You do not have permission to perform this action."
          : `Request failed (${response.status})`);
    throw new ApiError(message, response.status, payload?.details);
  }

  if (payload && typeof payload === "object" && "data" in payload) {
    return payload.data as T;
  }
  return payload as T;
}

export async function uploadImageFile(
  file: File,
  endpoint: "/api/upload/image" | "/api/upload/avatar" = "/api/upload/image"
): Promise<{ url: string; displayUrl: string }> {
  const formData = new FormData();
  formData.append("image", file);
  return apiRequest<{ url: string; displayUrl: string }>(endpoint, {
    method: "POST",
    body: formData,
    skipAuthHeader: endpoint === "/api/upload/avatar",
  });
}
