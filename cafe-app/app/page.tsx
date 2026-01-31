"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCafe } from "./dashboard/CafeContext";

const navLinks = [
  { label: "Menu", href: "/dashboard/menu" },
  { label: "Hakkimizda", href: "#hakkimizda" },
  { label: "Toplu Satis", href: "#toplu-satis" },
  { label: "Iletisim", href: "#iletisim" },
  { label: "Lokasyonlar", href: "#lokasyonlar" },
];

const menuItems = [
  { name: "Filtre Kahve", category: "Kahveler" },
  { name: "Latte", category: "Kahveler" },
  { name: "Americano", category: "Kahveler" },
  { name: "Cappuccino", category: "Kahveler" },
  { name: "Mocha", category: "Kahveler" },
  { name: "Flat White", category: "Kahveler" },
  { name: "Espresso", category: "Kahveler" },
  { name: "Macchiato", category: "Kahveler" },
  { name: "Cheesecake", category: "Tatlılar" },
  { name: "Brownie", category: "Tatlılar" },
  { name: "San Sebastian", category: "Tatlılar" },
  { name: "Kulup Sandvic", category: "Yemekler" },
  { name: "Avokadolu Tost", category: "Yemekler" },
  { name: "Sebzeli Kase", category: "Yemekler" },
  { name: "Cay", category: "Sıcak İçecekler" },
  { name: "Salep", category: "Sıcak İçecekler" },
  { name: "Sıcak Cikolata", category: "Sıcak İçecekler" },
  { name: "Limonata", category: "Soğuk İçecekler" },
  { name: "Buzlu Americano", category: "Soğuk İçecekler" },
  { name: "Buzlu Latte", category: "Soğuk İçecekler" },
];

type PanelType = "search" | "login" | "cart" | "profile" | null;

export default function Home() {
  const [panel, setPanel] = useState<PanelType>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);
  const [loggedInRole, setLoggedInRole] = useState<"admin" | "user" | null>(
    null
  );
  const [paymentMethod, setPaymentMethod] = useState<"card" | "on-site">("card");
  const [searchQuery, setSearchQuery] = useState("");
  const { cart, subtotal } = useCafe();

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }
    return menuItems.filter((item) =>
      item.name.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  useEffect(() => {
    const storedUsers = window.localStorage.getItem("kafebaba_users");
    const users = storedUsers ? JSON.parse(storedUsers) : [];
    const hasAdmin = users.some(
      (user: { email: string; role?: string }) =>
        user.email.toLowerCase() === "admin@admin.com"
    );
    if (!hasAdmin) {
      users.push({
        fullName: "Admin",
        email: "admin@admin.com",
        password: "admin",
        role: "admin",
        createdAt: new Date().toISOString(),
      });
      window.localStorage.setItem("kafebaba_users", JSON.stringify(users));
    }

    const session = window.localStorage.getItem("kafebaba_session");
    if (session) {
      const parsed = JSON.parse(session);
      setLoggedInUser(parsed.fullName || parsed.email);
      setLoggedInRole(parsed.role || "user");
    }
  }, []);

  const handleAuthSubmit = () => {
    if (!authEmail || !authPassword || (authMode === "register" && !fullName)) {
      setAuthMessage("Lutfen tum alanlari doldurun.");
      return;
    }

    if (authMode === "register") {
      const stored = window.localStorage.getItem("kafebaba_users");
      const users = stored ? JSON.parse(stored) : [];
      const exists = users.some(
        (user: { email: string }) =>
          user.email.toLowerCase() === authEmail.toLowerCase()
      );
      if (exists) {
        setAuthMessage("Bu e-posta ile kayit zaten var.");
        return;
      }
      users.push({
        fullName,
        email: authEmail,
        password: authPassword,
        role: "user",
        createdAt: new Date().toISOString(),
      });
      window.localStorage.setItem("kafebaba_users", JSON.stringify(users));
      setAuthMessage("Kayit basarili. Giris yapabilirsiniz.");
      setAuthMode("login");
      return;
    }

    const stored = window.localStorage.getItem("kafebaba_users");
    const users = stored ? JSON.parse(stored) : [];
    const match = users.find(
      (user: {
        email: string;
        password: string;
        fullName: string;
        role?: "admin" | "user";
      }) =>
        user.email.toLowerCase() === authEmail.toLowerCase() &&
        user.password === authPassword
    );
    if (!match) {
      setAuthMessage("E-posta veya sifre hatali.");
      return;
    }
    setLoggedInUser(match.fullName || match.email);
    setLoggedInRole(match.role || "user");
    window.localStorage.setItem(
      "kafebaba_session",
      JSON.stringify({
        email: match.email,
        fullName: match.fullName,
        role: match.role || "user",
      })
    );
    setAuthMessage("Giris basarili. Hos geldiniz!");
    setPanel(null);
  };

  return (
    <div
      className="min-h-screen text-slate-900"
      style={{
        backgroundImage:
          "radial-gradient(circle at top, rgba(255,245,230,0.35), transparent 55%), radial-gradient(circle at 20% 30%, rgba(255,220,170,0.2), transparent 45%), radial-gradient(circle at 80% 40%, rgba(120,70,30,0.25), transparent 50%), linear-gradient(180deg, #2b1a11 0%, #3a2416 35%, #2a1a12 65%, #1c120c 100%)",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="px-4 py-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-6 py-4">
          <img
            src="/logo.png"
            alt="Isletme logosu"
            className="h-28 w-auto object-contain sm:h-36 md:h-44"
          />
        </div>
      </div>

      <header className="px-4 pb-6 pt-5">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 md:flex-row md:justify-between">
          <button
            type="button"
            onClick={() => setPanel(loggedInUser ? "profile" : "login")}
            className="flex items-center gap-3 rounded-full bg-black px-5 py-2 text-white transition hover:bg-black/90"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-black">
              👤
            </span>
            <span className="text-sm font-semibold tracking-wide">
              {loggedInUser ? loggedInUser : "Profil"}
            </span>
          </button>

          <nav className="flex w-full flex-1 items-center justify-center">
            <ul className="flex w-full max-w-3xl flex-wrap items-center justify-center gap-3 rounded-full bg-black px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-white">
              {navLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="block rounded-full px-4 py-2 transition hover:scale-105 hover:bg-white/10 hover:shadow-[0_0_18px_rgba(255,255,255,0.35)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 rounded-full bg-black px-4 py-2 text-white">
            <button
              type="button"
              onClick={() => setPanel("search")}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm transition hover:bg-white/20"
            >
              🔍
            </button>
            <button
              type="button"
              onClick={() => setPanel(loggedInUser ? "profile" : "login")}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm transition hover:bg-white/20"
            >
              👤
            </button>
            <button
              type="button"
              onClick={() => setPanel("cart")}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-sm transition hover:bg-white/20"
            >
              🛒
            </button>
            {loggedInRole === "admin" ? (
              <Link
                href="/admin"
                className="rounded-full bg-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.3em] transition hover:bg-white/20"
              >
                Admin
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <main className="px-4 pb-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[32px] border border-black/10 bg-white/70 p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)] backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-[#008061]">
              Kafe On Siparis ve Rezervasyon
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
              Masani sec, menuyu belirle ve gelmeden once hazir olsun.
            </h1>
            <p className="mt-4 text-base text-slate-600">
              Erken siparis verenlere otomatik %10 indirim. Rezervasyon ve on
              siparis icin modern, sade bir deneyim.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/dashboard/menu"
                className="rounded-full bg-black px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-black/90"
              >
                Kahvelere Goz At
              </Link>
              <Link
                href="/dashboard/tables"
                className="rounded-full border border-black/20 bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-black transition hover:border-black/40"
              >
                Masalara Git
              </Link>
            </div>
          </section>

          <section className="relative overflow-hidden rounded-[32px] border border-black/10 bg-white/80 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.35)] backdrop-blur">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#ffffff,rgba(255,255,255,0.6),transparent_70%)]" />
            <div className="relative flex h-full min-h-[320px] flex-col items-center justify-center gap-6 px-6 py-10 text-center">
              <div className="rounded-full bg-[#ffe4f2] px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#ad005c]">
                Yeni Sezon
              </div>
              <h2 className="text-2xl font-semibold">
                Menu, masalar ve siparis akisi tek panelde.
              </h2>
              <p className="text-sm text-slate-600">
                Dashboard ile masa doluluklarini, menu kalemlerini ve indirimli
                erken siparisleri rahatca yonetebilirsin.
              </p>
              <div className="flex flex-wrap justify-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-700">
                <Link
                  href="/dashboard/tables"
                  className="rounded-full bg-[#ffe4f2] px-4 py-2 transition hover:bg-[#ffd3e8]"
                >
                  Canli Masa
                </Link>
                <Link
                  href="/dashboard/menu"
                  className="rounded-full bg-[#ffe4f2] px-4 py-2 transition hover:bg-[#ffd3e8]"
                >
                  Hizli Menu
                </Link>
              </div>
            </div>
          </section>
        </div>

        <section
          id="hakkimizda"
          className="mx-auto mt-10 max-w-6xl rounded-[32px] border border-black/10 bg-white/80 p-8 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.25)]"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#008061]">
            Hakkimizda
          </p>
          <h3 className="mt-3 text-2xl font-semibold">
            Kafeler icin hizli on siparis ve rezervasyon deneyimi.
          </h3>
          <p className="mt-3 text-sm text-slate-600">
            Masalar, menu ve siparis akisini tek panelde birlestiriyoruz.
          </p>
        </section>

        <section
          id="toplu-satis"
          className="mx-auto mt-6 grid max-w-6xl gap-4 md:grid-cols-2"
        >
          <div className="rounded-[28px] border border-black/10 bg-white/80 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#008061]">
              Toplu Satis
            </p>
            <p className="mt-3 text-sm text-slate-600">
              Kurumsal siparisler ve etkinlikler icin esnek paketler.
            </p>
            <p className="mt-3 text-sm text-slate-600">
              %20 kurumsal indirim + minimum 60 adet urun kosulu.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-700">
              <span className="rounded-full bg-[#ffe4f2] px-4 py-2">
                %20 Indirim
              </span>
              <span className="rounded-full bg-[#ffe4f2] px-4 py-2">
                Min 60 Adet
              </span>
            </div>
            <Link
              href="/dashboard/corporate"
              className="mt-4 inline-flex rounded-full bg-black px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-black/90"
            >
              Kurumsal Menuye Git
            </Link>
          </div>
          <div
            id="iletisim"
            className="rounded-[28px] border border-black/10 bg-white/80 p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#008061]">
              Iletisim
            </p>
            <p className="mt-3 text-sm text-slate-600">
              info@kafebaba.com • +90 555 000 00 00
            </p>
          </div>
        </section>

        <section
          id="lokasyonlar"
          className="mx-auto mt-6 max-w-6xl rounded-[28px] border border-black/10 bg-white/80 p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#008061]">
            Lokasyonlar
          </p>
          <p className="mt-3 text-sm text-slate-600">
            Kadikoy • Galata • Nisantasi
          </p>
        </section>
      </main>

      {panel ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-[28px] border border-black/10 bg-white p-6 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {panel === "search"
                  ? "Arama"
                  : panel === "login"
                  ? "Giris"
                  : "Sepetiniz"}
              </h3>
              <button
                type="button"
                onClick={() => setPanel(null)}
                className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em]"
              >
                Kapat
              </button>
            </div>

            {panel === "search" ? (
              <div className="mt-4 space-y-4">
                <input
                  type="text"
                  placeholder="Kahve ismi ara..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="w-full rounded-2xl border border-black/10 px-4 py-3 text-sm focus:border-black/30 focus:outline-none"
                />
                <div className="max-h-72 overflow-y-auto rounded-2xl border border-black/10 bg-[#fff6fb] px-4 py-3 text-sm">
                  {filteredItems.length > 0 ? (
                    <ul className="space-y-2">
                      {filteredItems.map((item) => (
                        <li
                          key={item.name}
                          className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2"
                        >
                          <span className="font-medium">{item.name}</span>
                          <span className="text-xs text-slate-500">
                            {item.category}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : searchQuery.trim().length > 0 ? (
                    <p className="text-sm text-slate-500">
                      Eslesen sonuc bulunamadi.
                    </p>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Arama yapmak icin bir urun adi yazin.
                    </p>
                  )}
                </div>
              </div>
            ) : null}

            {panel === "login" ? (
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-full border border-black/10 p-1 text-xs font-semibold uppercase tracking-[0.3em]">
                  <button
                    type="button"
                    onClick={() => setAuthMode("login")}
                    className={`flex-1 rounded-full px-3 py-2 transition ${
                      authMode === "login"
                        ? "bg-black text-white"
                        : "text-slate-500"
                    }`}
                  >
                    Giris
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthMode("register")}
                    className={`flex-1 rounded-full px-3 py-2 transition ${
                      authMode === "register"
                        ? "bg-black text-white"
                        : "text-slate-500"
                    }`}
                  >
                    Kayit Ol
                  </button>
                </div>
                {authMode === "register" ? (
                  <input
                    type="text"
                    placeholder="Ad Soyad"
                    className="w-full rounded-2xl border border-black/10 px-4 py-3 text-sm focus:border-black/30 focus:outline-none"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                ) : null}
                <input
                  type="email"
                  placeholder="E-posta"
                  className="w-full rounded-2xl border border-black/10 px-4 py-3 text-sm focus:border-black/30 focus:outline-none"
                  value={authEmail}
                  onChange={(event) => setAuthEmail(event.target.value)}
                />
                <input
                  type="password"
                  placeholder="Sifre"
                  className="w-full rounded-2xl border border-black/10 px-4 py-3 text-sm focus:border-black/30 focus:outline-none"
                  value={authPassword}
                  onChange={(event) => setAuthPassword(event.target.value)}
                />
                <button
                  type="button"
                  onClick={handleAuthSubmit}
                  className="w-full rounded-2xl bg-black px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white"
                >
                  {authMode === "register" ? "Kayit Ol" : "Giris Yap"}
                </button>
                {authMessage ? (
                  <p className="text-xs text-slate-500">{authMessage}</p>
                ) : null}
                {authMode === "register" ? (
                  <p className="text-xs text-slate-500">
                    Kayit oldugunuzda herkes kayit olabilir.
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Hesabin yoksa Kayit Ol sekmesine gec.
                  </p>
                )}
              </div>
            ) : null}

            {panel === "profile" ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-black/10 bg-[#fff6fb] px-4 py-4 text-sm">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                    Profil
                  </p>
                  <p className="mt-2 text-base font-semibold">
                    {loggedInUser}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {loggedInRole === "admin" ? "Admin" : "Kullanici"} hesap
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Deneme surumu kullanicisi
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoggedInUser(null);
                    setLoggedInRole(null);
                    window.localStorage.removeItem("kafebaba_session");
                    setAuthMessage("Cikis yapildi.");
                    setPanel(null);
                  }}
                  className="w-full rounded-2xl border border-black/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em]"
                >
                  Cikis Yap
                </button>
              </div>
            ) : null}

            {panel === "cart" ? (
              <div className="mt-4 space-y-4 text-sm text-slate-600">
                {cart.length > 0 ? (
                  <div className="space-y-3">
                    <div className="max-h-48 overflow-y-auto rounded-2xl border border-black/10 bg-[#fff6fb] px-4 py-3">
                      <ul className="space-y-2">
                        {cart.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2"
                          >
                            <span className="font-medium">{item.name}</span>
                            <span className="text-xs text-slate-500">
                              {item.quantity} x {item.price} TL
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span>Ara Toplam</span>
                      <span>{subtotal} TL</span>
                    </div>
                  </div>
                ) : (
                  <p>Sepetinizde henuz urun yok.</p>
                )}

                <div className="rounded-2xl border border-black/10 bg-white px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                    Odeme Yontemi
                  </p>
                  <div className="mt-3 space-y-2 text-sm">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "card"}
                        onChange={() => setPaymentMethod("card")}
                      />
                      Kartla ode
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "on-site"}
                        onChange={() => setPaymentMethod("on-site")}
                      />
                      Gidince mekanda ode (nakit/kart)
                    </label>
                  </div>
                </div>

                {paymentMethod === "card" ? (
                  <button
                    type="button"
                    className="w-full rounded-2xl bg-black px-5 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-white"
                  >
                    Odeme Yap
                  </button>
                ) : null}

                <Link
                  href="/dashboard/menu"
                  className="inline-flex rounded-full bg-black px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white"
                >
                  Menuye Git
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
