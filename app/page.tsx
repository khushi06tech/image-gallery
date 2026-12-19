"use client";

import { useState } from "react";
import CategoryFilter, { CategoryOption } from "../components/CategoryFilter";
import ImageGrid from "../components/ImageGrid";
import ImageModal from "../components/ImageModal";
import SearchBar from "../components/SearchBar";
import { images } from "../data/images";
import { ImageItem } from "../types/image";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryOption>("All");
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);

  const filteredImages = images.filter((image) => {
    const matchesSearch = image.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory = category === "All" || image.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Image Gallery</h1>

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      <div className="mb-6">
        <CategoryFilter selected={category} onSelect={setCategory} />
      </div>

      {filteredImages.length === 0 ? (
        <p className="text-gray-600">No images found.</p>
      ) : (
        <ImageGrid images={filteredImages} onSelect={setSelectedImage} />
      )}

      {selectedImage && (
        <ImageModal
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
        />
      )}
    </main>
  );
}