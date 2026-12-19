"use client";
import { CldImage } from "next-cloudinary";
import { useEffect } from "react";
import { ImageItem } from "../types/image";

type Props = {
  image: ImageItem;
  onClose: () => void;
};

export default function ImageModal({ image, onClose }: Props) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-lg bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-white hover:bg-black"
        >
          ✕
        </button>
        <CldImage
  src={image.publicId}
  alt={image.name}
  width={1200}
  height={800}
  sizes="(min-width: 768px) 768px, 100vw"
  className="max-h-[70vh] w-full bg-black object-contain"
           /> 
        <div className="p-4">
          <h2 className="text-xl font-semibold text-gray-900">{image.name}</h2>
          <p className="text-gray-500">{image.category}</p>
        </div>
      </div>
    </div>
  );
}