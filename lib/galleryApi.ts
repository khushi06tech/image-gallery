import { ImageItem } from "../types/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
const TOKEN_KEY = "admin-token";

// The login token is kept in the browser's localStorage
export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}
export function saveToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {}
}
export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

type ApiError = Error & { status?: number };

async function request<T>(path: string, options: RequestInit = {}, withAuth = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (withAuth) {
    const token = getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: ApiError = new Error(data.message || "Request failed");
    err.status = res.status;
    throw err;
  }
  return data as T;
}

// Public
export const fetchImages = () => request<ImageItem[]>("/api/images", { cache: "no-store" });

// Login
export const login = (email: string, password: string) =>
  request<{ token: string }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

export const checkSession = () => request<{ ok: boolean }>("/api/auth/me", {}, true);

// Admin only (they send your token)
export const createImage = (form: FormData) =>
  request<ImageItem>("/api/images", { method: "POST", body: form }, true);

export const updateImage = (id: string, form: FormData) =>
  request<ImageItem>(`/api/images/${id}`, { method: "PUT", body: form }, true);

export const deleteImage = (id: string) =>
  request<{ message: string }>(`/api/images/${id}`, { method: "DELETE" }, true);