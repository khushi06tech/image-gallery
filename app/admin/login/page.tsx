"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkSession, clearToken, getToken, login, saveToken } from "../../../lib/galleryApi";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // "Remember me": if a valid token is already saved, skip the login form
  useEffect(() => {
    if (!getToken()) return;
    checkSession()
      .then(() => router.replace("/admin"))
      .catch((err: { status?: number }) => {
        if (err?.status === 401) clearToken(); // only a truly invalid token is thrown away
      });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await login(email, password);
      saveToken(token);
      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-pink-50 p-4 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      <form
        onSubmit={handleSubmit}
        className="pop-in w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800"
      >
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Admin login</h1>
        <p className="mb-5 mt-1 text-sm text-slate-500 dark:text-slate-400">
          Only the gallery owner can sign in.
        </p>

        <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="username"
          className={`${inputClass} mb-4`}
        />

        <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className={`${inputClass} mb-4`}
        />

        {error && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-gradient-to-r from-indigo-600 to-pink-500 py-2.5 font-medium text-white transition hover:opacity-90 active:scale-95 disabled:opacity-60"
        >
          {busy ? "Signing in..." : "Log in"}
        </button>

        <Link href="/" className="mt-4 block text-center text-sm text-indigo-600 hover:underline dark:text-indigo-400">
          Back to gallery
        </Link>
      </form>
    </main>
  );
}