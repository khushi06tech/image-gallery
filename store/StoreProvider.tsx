"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";
import { setFavorites } from "./favoritesSlice";

const CACHE_KEY = "gallery-favorites";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CACHE_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed)) {
        // keep only text ids (old number ids from before are dropped)
        store.dispatch(setFavorites(parsed.filter((x) => typeof x === "string")));
      }
    } catch {}

    const unsubscribe = store.subscribe(() => {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(store.getState().favorites.ids));
      } catch {}
    });
    return unsubscribe;
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}