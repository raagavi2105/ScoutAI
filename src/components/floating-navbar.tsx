"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function FloatingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const navItems = [
    { href: "/", label: "Home" },
    { href: "/scout", label: "Scout" },
    { href: "/candidates", label: "Candidates" },
    { href: "/upload", label: "Upload CV" },
    { href: "/insights", label: "Insights" },
  ];

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 py-4">
      <nav
        className={`pointer-events-auto flex w-full max-w-7xl items-center justify-between rounded-2xl px-4 transition-all duration-300 ${
          isScrolled
            ? "glass-panel py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
            : "glass-panel py-3.5"
        }`}
      >
        <Link href="/" className="flex items-center gap-2">
          <img
            src="https://cdn.prod.website-files.com/66d017bee914d25aa0a45529/69bcce5b7a55047ee838cb6b_image%20(2).png"
            alt="Deccan AI"
            className="h-6 w-auto"
          />
          <span className="gradient-text text-sm font-bold tracking-wide">ScoutAI</span>
        </Link>
        <div className="flex items-center gap-5 text-sm text-slate-300">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="micro-bounce transition hover:text-white">
              {item.label}
            </Link>
          ))}
          <Link href="/scout#copilot" className="micro-bounce rounded-lg border border-white/20 px-3 py-1.5 text-cyan-200 transition hover:border-cyan-300 hover:text-cyan-100">
            Copilot
          </Link>
        </div>
      </nav>
    </header>
  );
}


