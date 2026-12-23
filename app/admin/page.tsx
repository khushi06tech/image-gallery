"use client";

import { useEffect, useRef, useState } from "react";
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
const MAX_SIZE = 4 * 1024 * 1024; // 4 MB

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

export default function AdminPage() {
  const router = useRouter();
  const { images, loading, reload } = useImages();

  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  // Upload flow
  const pickerRef = useRef<HTMLInputElement>(null);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("Nature");
  const [uploadError, setUploadError] = useState("");

  // Edit flow
  const editPickerRef = useRef<HTMLInputElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("Nature");
  const [editFile, setEditFile] = useState<File | null>(null);

  // Only a logged-in admin may stay here
  useEffect(() => {
    if (!getToken()) {
      router.replace("/admin/login");
      return;
    }
    checkSession()
      .then(() => setReady(true))
      .catch((err: { status?: number }) => {
        if (err?.status === 401) {
          // The server clearly said the token is invalid or expired
          clearToken();
          router.replace("/admin/login");
        } else {
          // A hiccup (slow server, no internet): stay logged in
          setReady(true);
          setMessage({
            type: "error",
            text: "Could not reach the server to confirm your login. Actions may fail until it reconnects.",
          });
        }
      });
  }, [router]);

  // Frees the preview picture from memory when it is no longer needed
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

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

  // ---------- UPLOAD ----------
  // 1) The Upload button opens the file picker
  // 2) After choosing a photo, a small window appears with Name, Category and Submit
  function handlePick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = ""; // lets you choose the same file again later
    if (!picked) return;
    if (picked.size > MAX_SIZE) {
      setMessage({ type: "error", text: "That photo is bigger than 4 MB. Please choose a smaller one." });
      return;
    }
    setMessage(null);
    setUploadError("");
    setNewFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
    setName(picked.name.replace(/\.[^.]+$/, "")); // file name without ".jpg"
    setCategory("Nature");
  }

  function closeUpload() {
    setNewFile(null);
    setPreviewUrl(null);
    setUploadError("");
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!newFile) return;
    setBusy(true);
    setUploadError("");
    try {
      const form = new FormData();
      form.append("name", name);
      form.append("category", category);
      form.append("file", newFile);
      await createImage(form);
      closeUpload();
      await reload();
      setMessage({ type: "ok", text: "Photo added." });
    } catch (err) {
      const e2 = err as { status?: number; message?: string };
      if (e2.status === 401) {
        clearToken();
        router.replace("/admin/login");
        return;
      }
      setUploadError(e2.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  // ---------- EDIT ----------
  function startEdit(id: string, currentName: string, currentCategory: Category) {
    setEditingId(id);
    setEditName(currentName);
    setEditCategory(currentCategory);
    setEditFile(null);
    setMessage(null);
  }

  function handleEditPick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    if (picked.size > MAX_SIZE) {
      setMessage({ type: "error", text: "That photo is bigger than 4 MB. Please choose a smaller one." });
      return;
    }
    setEditFile(picked);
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

  // ---------- DELETE ----------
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

        {/* UPLOAD BUTTON */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-md dark:bg-slate-800">
          <div>
            <h2 className="text-lg font-semibold">Add a new photo</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Click Upload, choose a photo, then confirm its name and category.
            </p>
          </div>
          <button
            onClick={() => pickerRef.current?.click()}
            disabled={busy}
            className="rounded-lg bg-gradient-to-r from-indigo-600 to-pink-500 px-6 py-2.5 font-medium text-white transition hover:opacity-90 active:scale-95 disabled:opacity-60"
          >
            ⬆ Upload
          </button>
          <input ref={pickerRef} type="file" accept="image/*" onChange={handlePick} className="hidden" />
        </div>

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
                    <input ref={editPickerRef} type="file" accept="image/*" onChange={handleEditPick} className="hidden" />
                    <button
                      type="button"
                      onClick={() => editPickerRef.current?.click()}
                      className="rounded-lg bg-slate-100 px-4 py-2 text-sm transition hover:bg-slate-200 active:scale-95 dark:bg-slate-700 dark:hover:bg-slate-600"
                    >
                      Replace photo
                    </button>
                    <span className="ml-3 text-sm text-slate-500 dark:text-slate-400">
                      {editFile ? editFile.name : "Keeping the current photo"}
                    </span>
                  </div>
                  <div className="flex gap-2 sm:col-span-2">
                    <button
                      onClick={() => handleSave(image.id)}
                      disabled={busy}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white transition hover:bg-indigo-700 active:scale-95 disabled:opacity-60"
                    >
                      {busy ? "Saving..." : "Save"}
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

      {/* UPLOAD WINDOW: appears after you choose a photo */}
      {newFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => !busy && closeUpload()}
        >
          <form
            onSubmit={handleUpload}
            onClick={(e) => e.stopPropagation()}
            className="pop-in w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl dark:bg-slate-800"
          >
            <h2 className="mb-4 text-lg font-semibold">Add this photo</h2>

            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Preview"
                className="mb-4 max-h-56 w-full rounded-lg bg-black object-contain"
              />
            )}

            <label className="mb-1 block text-sm">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
              className={`${inputClass} mb-3`}
            />

            <label className="mb-1 block text-sm">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            {uploadError && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                {uploadError}
              </p>
            )}

            <div className="mt-5 flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-gradient-to-r from-indigo-600 to-pink-500 px-5 py-2 font-medium text-white transition hover:opacity-90 active:scale-95 disabled:opacity-60"
              >
                {busy ? "Uploading..." : "Submit"}
              </button>
              <button
                type="button"
                onClick={closeUpload}
                disabled={busy}
                className="rounded-lg bg-slate-100 px-5 py-2 transition hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}