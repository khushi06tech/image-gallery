"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken, getToken } from "../lib/galleryApi";

export default function AdminBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);

  // Look for the token every time the page changes
  useEffect(() => {
    setLoggedIn(!!getToken());
  }, [pathname]);

  // The admin pages have their own header, so we show this bar only on the public gallery
  if (!loggedIn || pathname.startsWith("/admin")) return null;

  function logout() {
    clearToken();
    setLoggedIn(false);
    router.push("/admin/login");
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 flex items-center gap-3 rounded-full bg-slate-900/90 px-4 py-2 text-sm text-white shadow-lg backdrop-blur dark:bg-slate-100/90 dark:text-slate-900">
      <span>👤 Admin</span>
      <Link href="/admin" className="underline-offset-2 hover:underline">
        Dashboard
      </Link>
      <button
        onClick={logout}
        className="rounded-full bg-white/20 px-3 py-1 transition hover:bg-white/30 active:scale-95 dark:bg-slate-900/10 dark:hover:bg-slate-900/20"
      >
        Log out
      </button>
    </div>
  );
}