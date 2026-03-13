"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navigation() {
  const [open, setOpen] = useState(false);

  const pathname = usePathname();

  return (
    <div className="relative z-50">
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 bg-white/80 backdrop-blur-sm rounded-full shadow-md shadow-purple-200 flex flex-col items-center justify-center gap-1 hover:shadow-lg transition-shadow border border-purple-100"
      >
        <span
          className={`block w-4 h-0.5 bg-purple-600 transition-all ${open ? "rotate-45 translate-y-[3px]" : ""}`}
        />
        <span
          className={`block w-4 h-0.5 bg-purple-600 transition-all ${open ? "opacity-0" : ""}`}
        />
        <span
          className={`block w-4 h-0.5 bg-purple-600 transition-all ${open ? "-rotate-45 -translate-y-[3px]" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-12 right-0 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg shadow-purple-200/50 overflow-hidden min-w-[180px] border border-purple-100">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className={`block px-4 py-3 text-sm hover:bg-purple-50 transition-colors ${pathname === "/" ? "text-pink-500 font-medium" : "text-purple-700"}`}
          >
            Swipen
          </Link>
          <Link
            href="/liked"
            onClick={() => setOpen(false)}
            className={`block px-4 py-3 text-sm hover:bg-purple-50 transition-colors ${pathname === "/liked" ? "text-pink-500 font-medium" : "text-purple-700"}`}
          >
            Mijn favorieten
          </Link>
        </div>
      )}
    </div>
  );
}
