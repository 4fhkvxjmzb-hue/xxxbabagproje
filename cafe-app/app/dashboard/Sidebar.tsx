"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard/tables", label: "🪑 Masa Yonetimi" },
  { href: "/dashboard/menu", label: "☕ Menu & Siparis" },
  { href: "/dashboard/corporate", label: "🏢 Kurumsal Menu" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col gap-6 rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-sm backdrop-blur md:sticky md:top-8 md:min-h-[calc(100vh-4rem)] md:w-64">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
          Kontrol Paneli
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          KAFEBABA
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Masa, menu ve siparis akisini tek panelden yonetin.
        </p>
      </div>

      <nav className="flex flex-col gap-2">
        <Link
          href="/"
          className="rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
        >
          ← Ana Menuye Don
        </Link>
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-emerald-600 text-white shadow"
                  : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
        <Link
          href="/admin"
          className="rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
        >
          🛠 Admin Panel
        </Link>
      </nav>

      <div className="mt-auto rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-4 text-xs text-emerald-800">
        %10 Erken Siparis kampanyasi aktif.
      </div>
    </aside>
  );
}
