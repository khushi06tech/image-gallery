"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchImages } from "./galleryApi";
import { ImageItem } from "../types/image";

const CACHE_KEY = "gallery-images";

export function useImages() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const list = await fetchImages();
      setImages(list);
      setError("");
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(list));
      } catch {}
    } catch {
      setError("Could not load images. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Show the cached list right away, then fetch fresh data
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        setImages(JSON.parse(cached));
        setLoading(false);
      }
    } catch {}
    reload();
  }, [reload]);

  return { images, loading, error, reload };
}