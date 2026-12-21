"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CldImage } from "next-cloudinary";
import { Category } from "../../types/image";
import { useImages } from "../../lib/useImages";
import {
  checkSession,
  clearToken,
  createImage,
  deleteImage,
  getToken,
  updateImage,
} from "../../lib/galleryApi";

const CATEGORIES: Category[] = ["Nature", "Technology", "People", "Architecture"];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

export default function AdminPage() {
  const router = useRouter();
  const { images, loading, reload } = useImages();

  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // "Add" form
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("Nature");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);

  // "Edit" form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("Nature");
  const [editFile, setEditFile] = useState<File | null>(null);

  // Only a logged-in admin may stay on this page
  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    checkSession()
      .then(() => setReady(true))
      .catch(() => {
        clearToken();
        router.replace("/admin/login");
      });
  }, [router]);

  function handleError(err: unknown) {
    const e = err as { status?: number; message?: string };
    if (e.status === 401) {
      clearToken();
      router.replace("/admin/login");
      return;
    }
    setMessage({ type: "error", text: e.message || "Something went wrong" });
  }

  function logout() {
    clearToken();
    router.push("/admin/login");
  }

  // CREATE
  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!file) {
      setMessage({ type: "error", text: "Please choose a photo." });
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append("name", name);
      form.append("category", category);
      form.append("file", file);
      await createImage(form);
      setName("");
      setFile(null);
      setFileKey((k) => k + 1);
      await reload();
      setMessage({ type: "ok", text: "Photo added." });
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  // UPDATE
  function startEdit(id: string, currentName: string, currentCategory: Category) {
    setEditingId(id);
    setEditName(currentName);
    setEditCategory(currentCategory);
    setEditFile(null);
    setMessage(null);
  }

  async function handleSave(id: string) {
    setBusy(true);
    setMessage(null);
    try {
      const form = new FormData();
      form.append("name", editName);
      form.append("category", editCategory);
      if (editFile) form.append("file", editFile);
      await updateImage(id, form);
      setEditingId(null);
      await reload();
      setMessage({ type: "ok", text: "Photo updated." });
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  // DELETE
  async function handleDelete(id: string, photoName: string) {
    if (!window.confirm(`Delete "${photoName}"? This cannot be undone.`)) return;
    setBusy(true);
    setMessage(null);
    try {
      await deleteImage(id);
      await reload();
      setMessage({ type: "ok", text: "Photo deleted." });
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center text-slate-500">
        Checking login...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 dark:text-slate-100">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <div className="flex gap-2">
            <Link
              href="/"
              className="rounded-full bg-white/80 px-4 py-2 text-sm shadow-sm transition hover:bg-white dark:bg-slate-800/80"
            >
              View gallery
            </Link>
            <button
              onClick={logout}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm text-white transition hover:bg-slate-700 active:scale-95 dark:bg-slate-100 dark:text-slate-900"
            >
              Log out
            </button>
          </div>
        </header>

        {message && (
          <p
            role="status"
            className={`mb-4 rounded-lg px-4 py-2 text-sm ${
              message.type === "ok"
                ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300"
                : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
            }`}
          >
            {message.text}
          </p>
        )}

        {/* ADD */}
        <form onSubmit={handleAdd} className="mb-8 rounded-2xl bg-white p-5 shadow-md dark:bg-slate-800">
          <h2 className="mb-4 text-lg font-semibold">Add a new photo</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-sm">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className={inputClass}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="mb-1 block text-sm">Photo (max 4 MB)</label>
            <input
              key={fileKey}
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="mt-4 rounded-lg bg-gradient-to-r from-indigo-600 to-pink-500 px-5 py-2 font-medium text-white transition hover:opacity-90 active:scale-95 disabled:opacity-60"
          >
            {busy ? "Please wait..." : "Upload"}
          </button>
        </form>

        {/* LIST */}
        <h2 className="mb-3 text-lg font-semibold">Your photos ({images.length})</h2>
        {loading && images.length === 0 && <p className="text-slate-500">Loading...</p>}

        <ul className="space-y-3">
          {images.map((image) => (
            <li key={image.id} className="rounded-2xl bg-white p-4 shadow-md dark:bg-slate-800">
              <div className="flex items-center gap-4">
                <CldImage
                  src={image.publicId}
                  alt={image.name}
                  width={160}
                  height={120}
                  crop="fill"
                  className="h-16 w-20 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{image.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{image.category}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => startEdit(image.id, image.name, image.category)}
                    disabled={busy}
                    className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm text-indigo-700 transition hover:bg-indigo-100 active:scale-95 dark:bg-indigo-950 dark:text-indigo-300"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(image.id, image.name)}
                    disabled={busy}
                    className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-700 transition hover:bg-red-100 active:scale-95 dark:bg-red-950 dark:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {editingId === image.id && (
                <div className="mt-4 grid gap-3 border-t border-slate-200 pt-4 dark:border-slate-700 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm">Name</label>
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={80} className={inputClass} />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm">Category</label>
                    <select value={editCategory} onChange={(e) => setEditCategory(e.target.value as Category)} className={inputClass}>
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm">Replace photo (optional)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditFile(e.target.files?.[0] ?? null)}
                      className="block w-full text-sm"
                    />
                  </div>
                  <div className="flex gap-2 sm:col-span-2">
                    <button
                      onClick={() => handleSave(image.id)}
                      disabled={busy}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white transition hover:bg-indigo-700 active:scale-95 disabled:opacity-60"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="rounded-lg bg-slate-100 px-4 py-2 text-sm transition hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}