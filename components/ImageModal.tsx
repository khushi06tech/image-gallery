"use client";

import { useEffect } from "react";
import { CldImage } from "next-cloudinary";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="pop-in relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close preview"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition hover:bg-black active:scale-90"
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
        <div className="p-5">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{image.name}</h2>
          <p className="text-slate-500 dark:text-slate-400">{image.category}</p>
        </div>
      </div>
    </div>
  );
}