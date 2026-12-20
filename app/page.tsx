"use client";

import { useEffect, useMemo, useState } from "react";
import CategoryFilter, { CategoryOption } from "../components/CategoryFilter";
import ImageGrid from "../components/ImageGrid";
import ImageModal from "../components/ImageModal";
import SearchBar from "../components/SearchBar";
import { images } from "../data/images";
import { ImageItem } from "../types/image";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { clearError, toggleFavorite } from "../store/favoritesSlice";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryOption>("All");
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Read from the Redux notice board
  const dispatch = useAppDispatch();
  const favoriteIds = useAppSelector((state) => state.favorites.ids);
  const error = useAppSelector((state) => state.favorites.error);

  // CACHING: useMemo remembers the result and only recalculates when something it uses changes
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

  // Pin a note on the board: "toggle this favorite"
  const handleToggleFavorite = (id: number) => {
    dispatch(toggleFavorite({ id, favorite: !favoriteIds.includes(id) }));
  };

  // Hide the error message after 3 seconds
  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => dispatch(clearError()), 3000);
    return () => clearTimeout(timer);
  }, [error, dispatch]);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Image Gallery</h1>

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <CategoryFilter selected={category} onSelect={setCategory} />
        <button
          onClick={() => setFavoritesOnly(!favoritesOnly)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            favoritesOnly ? "bg-red-500 text-white" : "bg-white text-gray-700 hover:bg-gray-200"
          }`}
        >
          ❤️ Favorites ({favoriteIds.length})
        </button>
      </div>

      {filteredImages.length === 0 ? (
        <p className="text-gray-600">No images found.</p>
      ) : (
        <ImageGrid
          images={filteredImages}
          favoriteIds={favoriteIds}
          onSelect={setSelectedImage}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      {selectedImage && (
        <ImageModal image={selectedImage} onClose={() => setSelectedImage(null)} />
      )}

      {error && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded bg-red-600 px-4 py-2 text-white shadow"
        >
          {error}
        </div>
      )}
    </main>
  );
}