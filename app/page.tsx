"use client";

import { useEffect, useMemo, useState } from "react";
import CategoryFilter, { CategoryOption } from "../components/CategoryFilter";
import ImageGrid from "../components/ImageGrid";
import ImageModal from "../components/ImageModal";
import SearchBar from "../components/SearchBar";
import ThemeToggle from "../components/ThemeToggle";
import { images } from "../data/images";
import { ImageItem } from "../types/image";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearError, toggleFavorite } from "../store/favoritesSlice";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryOption>("All");
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const dispatch = useAppDispatch();
  const favoriteIds = useAppSelector((state) => state.favorites.ids);
  const error = useAppSelector((state) => state.favorites.error);

  const filteredImages = useMemo(
    () =>
      images.filter((image) => {
        const matchesSearch = image.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = category === "All" || image.category === category;
        const matchesFavorite = !favoritesOnly || favoriteIds.includes(image.id);
        return matchesSearch && matchesCategory && matchesFavorite;
      }),
    [search, category, favoritesOnly, favoriteIds]
  );

  const handleToggleFavorite = (id: number) => {
    dispatch(toggleFavorite({ id, favorite: !favoriteIds.includes(id) }));
  };

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => dispatch(clearError()), 3000);
    return () => clearTimeout(timer);
  }, [error, dispatch]);

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 dark:text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">
              Image Gallery
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Browse, search and save your favorite photos.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <div className="mb-4">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-3">
          <CategoryFilter selected={category} onSelect={setCategory} />
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition active:scale-95 ${
              favoritesOnly
                ? "bg-red-500 text-white shadow-md"
                : "bg-white/80 text-slate-700 hover:bg-white hover:shadow dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            ❤️ Favorites ({favoriteIds.length})
          </button>
        </div>

        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          {filteredImages.length} {filteredImages.length === 1 ? "photo" : "photos"}
        </p>

        {filteredImages.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-5xl">🔍</p>
            <p className="mt-4 text-lg font-medium">No images found</p>
            <p className="text-slate-500 dark:text-slate-400">Try another word or category.</p>
          </div>
        ) : (
          <ImageGrid
            images={filteredImages}
            favoriteIds={favoriteIds}
            onSelect={setSelectedImage}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
      </div>

      {selectedImage && (
        <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
      )}

      {error && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-red-600 px-5 py-2 text-white shadow-lg"
        >
          {error}
        </div>
      )}
    </main>
  );
}