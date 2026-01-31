"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCafe } from "../dashboard/CafeContext";

type TableStatus = "available" | "occupied";

type Table = {
  id: number;
  seats: number;
};

const categoryOrder = [
  "Kahveler",
  "Tatlılar",
  "Yemekler",
  "Sıcak İçecekler",
  "Soğuk İçecekler",
];

export default function AdminPage() {
  const {
    tableStatus,
    setTableStatus,
    tables,
    addTable,
    removeTable,
    updateTableSeats,
    earlyOrderDiscountRate,
    setEarlyOrderDiscountRate,
    corporateDiscountRate,
    setCorporateDiscountRate,
    menuItems,
    setMenuItemPrice,
    setMenuItemDiscount,
    addMenuItem,
    corporateMenuItems,
    setCorporateMenuItemPrice,
    setCorporateMenuItemDiscount,
  } = useCafe();
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Kahveler");
  const [newItemDiscount, setNewItemDiscount] = useState("0");
  const [newItemMessage, setNewItemMessage] = useState("");
  const [newTableSeats, setNewTableSeats] = useState("2");
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkedAuth, setCheckedAuth] = useState(false);

  useEffect(() => {
    const session = window.localStorage.getItem("kafebaba_session");
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed.role === "admin") {
        setIsAdmin(true);
      }
    }
    setCheckedAuth(true);
  }, []);

  const occupancy = useMemo(() => {
    const total = tables.length;
    const occupied = tables.filter(
      (table) => (tableStatus[table.id] ?? "available") === "occupied"
    ).length;
    const available = total - occupied;
    return {
      total,
      occupied,
      available,
      occupiedRate: total ? Math.round((occupied / total) * 100) : 0,
    };
  }, [tableStatus]);

  const groupedMenuItems = useMemo(() => {
    const groups = menuItems.reduce<Record<string, typeof menuItems>>(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
      },
      {}
    );
    return categoryOrder
      .filter((category) => groups[category]?.length)
      .map((category) => ({
        category,
        items: groups[category],
      }));
  }, [menuItems]);

  const groupedCorporateItems = useMemo(() => {
    const groups = corporateMenuItems.reduce<Record<string, typeof corporateMenuItems>>(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
      },
      {}
    );
    return categoryOrder
      .filter((category) => groups[category]?.length)
      .map((category) => ({
        category,
        items: groups[category],
      }));
  }, [corporateMenuItems]);

  const handleRateChange = (
    value: string,
    setter: (rate: number) => void
  ) => {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return;
    const clamped = Math.min(Math.max(numeric, 0), 60);
    setter(clamped / 100);
  };

  const handlePriceChange = (
    value: string,
    setter: (price: number) => void
  ) => {
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return;
    const clamped = Math.max(numeric, 0);
    setter(clamped);
  };

  const renderTableButton = (tableId: number, status: TableStatus) => {
    const isActive = (tableStatus[tableId] ?? "available") === status;
    return (
      <button
        type="button"
        onClick={() => setTableStatus(tableId, status)}
        className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] transition ${
          isActive
            ? "bg-emerald-600 text-white"
            : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
        }`}
      >
        {status === "available" ? "Bos" : "Dolu"}
      </button>
    );
  };

  const handleAddMenuItem = () => {
    if (!newItemName.trim() || !newItemPrice) {
      setNewItemMessage("Urun adi ve fiyat zorunludur.");
      return;
    }
    const price = Number(newItemPrice);
    const discountPercent = Number(newItemDiscount);
    if (Number.isNaN(price) || price < 0) {
      setNewItemMessage("Fiyat gecersiz.");
      return;
    }
    const discountRate = Number.isNaN(discountPercent)
      ? 0
      : Math.min(Math.max(discountPercent, 0), 60) / 100;

    addMenuItem({
      name: newItemName.trim(),
      price,
      category: newItemCategory as typeof newItemCategory,
      discountRate,
    });
    setNewItemName("");
    setNewItemPrice("");
    setNewItemDiscount("0");
    setNewItemMessage("Urun eklendi.");
  };

  const handleAddTable = () => {
    const seats = Number(newTableSeats);
    if (Number.isNaN(seats) || seats <= 0) {
      return;
    }
    addTable(seats);
    setNewTableSeats("2");
  };

  if (!checkedAuth) {
    return (
      <div className="min-h-screen bg-[#f5fff9] px-4 py-10 text-slate-900">
        <div className="mx-auto max-w-2xl rounded-[32px] border border-emerald-100 bg-white/90 p-6 text-sm text-slate-600">
          Yukleniyor...
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f5fff9] px-4 py-10 text-slate-900">
        <div className="mx-auto max-w-2xl rounded-[32px] border border-emerald-100 bg-white/90 p-6 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Erisim Engellendi
          </p>
          <h1 className="mt-3 text-2xl font-semibold">Admin Yetkisi Gerekli</h1>
          <p className="mt-2 text-sm text-slate-500">
            Bu alana sadece admin hesabi ile girilebilir.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              href="/"
              className="rounded-full border border-emerald-200 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-900 transition hover:bg-emerald-50"
            >
              Ana Menuye Don
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5fff9] px-4 py-10 text-slate-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-[32px] border border-emerald-100 bg-white/90 p-6 shadow-sm">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
                Admin Panel
              </p>
              <h1 className="mt-2 text-3xl font-semibold">Kafebaba Yonetimi</h1>
              <p className="mt-2 text-sm text-slate-500">
                Masa durumlari ve indirim oranlarini buradan guncelleyebilirsiniz.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex rounded-full border border-emerald-200 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-900 transition hover:bg-emerald-50"
            >
              Ana Menuye Don
            </Link>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div
              id="masa-guncelleme"
              className="rounded-[28px] border border-emerald-100 bg-white/90 p-6"
            >
              <h2 className="text-lg font-semibold text-emerald-800">
                Masa Doluluk Yonetimi
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Secili masa durumlari menu ve dashboard ekranlarina otomatik yansir.
              </p>
              <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                Doluluk: %{occupancy.occupiedRate} • Dolu {occupancy.occupied} / Bos {occupancy.available}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {tables.map((table) => (
                  <div
                    key={table.id}
                    className="rounded-2xl border border-emerald-100 bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">Masa {table.id}</p>
                        <p className="text-xs text-slate-500">{table.seats} Kisi</p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
                        {tableStatus[table.id] === "occupied" ? "Dolu" : "Bos"}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {renderTableButton(table.id, "available")}
                      {renderTableButton(table.id, "occupied")}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="masa-duzenleme"
              className="rounded-[28px] border border-emerald-100 bg-white/90 p-6"
            >
              <h2 className="text-lg font-semibold text-emerald-800">
                Masa Duzenleme
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Masa ekleme, silme ve kisi sayisini guncelleme islemleri.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  min={1}
                  value={newTableSeats}
                  onChange={(event) => setNewTableSeats(event.target.value)}
                  className="w-28 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddTable}
                  className="rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white"
                >
                  Masa Ekle
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {tables.map((table) => (
                  <div
                    key={`edit-${table.id}`}
                    className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold">Masa {table.id}</p>
                      <p className="text-xs text-slate-500">
                        {table.seats} Kisi
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="number"
                        min={1}
                        value={table.seats}
                        onChange={(event) =>
                          updateTableSeats(
                            table.id,
                            Number(event.target.value) || table.seats
                          )
                        }
                        className="w-20 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => removeTable(table.id)}
                        className="rounded-full border border-emerald-200 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700 transition hover:bg-emerald-50"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="urun-guncelleme"
              className="rounded-[28px] border border-emerald-100 bg-white/90 p-6"
            >
              <h2 className="text-lg font-semibold text-emerald-800">
                Urun Guncelleme
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Menuye yeni urun ekleyin ve kategorisini secin.
              </p>
              <div className="mt-4 grid gap-3">
                <input
                  type="text"
                  placeholder="Urun adi"
                  value={newItemName}
                  onChange={(event) => setNewItemName(event.target.value)}
                  className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Fiyat"
                    value={newItemPrice}
                    onChange={(event) => setNewItemPrice(event.target.value)}
                    className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm"
                  />
                  <select
                    value={newItemCategory}
                    onChange={(event) => setNewItemCategory(event.target.value)}
                    className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm"
                  >
                    <option value="Kahveler">Kahveler</option>
                    <option value="Tatlılar">Tatlılar</option>
                    <option value="Yemekler">Yemekler</option>
                    <option value="Sıcak İçecekler">Sicak Icecekler</option>
                    <option value="Soğuk İçecekler">Soguk Icecekler</option>
                  </select>
                </div>
                <input
                  type="number"
                  min={0}
                  max={60}
                  placeholder="Indirim %"
                  value={newItemDiscount}
                  onChange={(event) => setNewItemDiscount(event.target.value)}
                  className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddMenuItem}
                  className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Urun Ekle
                </button>
                {newItemMessage ? (
                  <p className="text-xs text-emerald-600">{newItemMessage}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-emerald-100 bg-white/90 p-6">
              <h2 className="text-lg font-semibold text-emerald-800">
                Indirim Yonetimi
              </h2>
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
                    Erken Siparis Indirimi
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={Math.round(earlyOrderDiscountRate * 100)}
                      onChange={(event) =>
                        handleRateChange(event.target.value, setEarlyOrderDiscountRate)
                      }
                      className="w-20 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                    />
                    <span className="text-sm text-slate-600">%</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Normal menu icin uygulanir.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
                    Kurumsal Indirim
                  </p>
                  <div className="mt-3 flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={Math.round(corporateDiscountRate * 100)}
                      onChange={(event) =>
                        handleRateChange(event.target.value, setCorporateDiscountRate)
                      }
                      className="w-20 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                    />
                    <span className="text-sm text-slate-600">%</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Kurumsal menu icin uygulanir.
                  </p>
                </div>
              </div>
            </div>

            <div
              id="menu-guncelleme"
              className="rounded-[28px] border border-emerald-100 bg-white/90 p-6"
            >
              <h2 className="text-lg font-semibold text-emerald-800">
                Menu & Siparis Guncelleme
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Urun fiyatlarini ve urune ozel indirimi buradan degistirebilirsiniz.
              </p>
              <div className="mt-4 space-y-4">
                {groupedMenuItems.map((group, index) => (
                  <details
                    key={group.category}
                    className="rounded-2xl border border-emerald-100 bg-white/90 p-4"
                    open={index === 0}
                  >
                    <summary className="cursor-pointer list-none text-base font-semibold text-emerald-800">
                      <div className="flex items-center justify-between">
                        <span>{group.category}</span>
                        <span className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500">
                          Ac/Kapat
                        </span>
                      </div>
                    </summary>
                    <div className="mt-4 grid gap-3">
                      {group.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-semibold">{item.name}</p>
                            <p className="text-xs text-slate-500">{item.category}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <label className="flex items-center gap-2">
                              <span className="text-slate-500">Fiyat</span>
                              <input
                                type="number"
                                min={0}
                                value={item.price}
                                onChange={(event) =>
                                  handlePriceChange(event.target.value, (price) =>
                                    setMenuItemPrice(item.id, price)
                                  )
                                }
                                className="w-24 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="flex items-center gap-2">
                              <span className="text-slate-500">Indirim %</span>
                              <input
                                type="number"
                                min={0}
                                max={60}
                                value={Math.round(item.discountRate * 100)}
                                onChange={(event) =>
                                  handleRateChange(event.target.value, (rate) =>
                                    setMenuItemDiscount(item.id, rate)
                                  )
                                }
                                className="w-20 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            <div
              id="kurumsal-menu-guncelleme"
              className="rounded-[28px] border border-emerald-100 bg-white/90 p-6"
            >
              <h2 className="text-lg font-semibold text-emerald-800">
                Kurumsal Menu Guncelleme
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Kurumsal urun fiyatlari ve urune ozel indirimi guncelleyin.
              </p>
              <div className="mt-4 space-y-4">
                {groupedCorporateItems.map((group, index) => (
                  <details
                    key={`corp-${group.category}`}
                    className="rounded-2xl border border-emerald-100 bg-white/90 p-4"
                    open={index === 0}
                  >
                    <summary className="cursor-pointer list-none text-base font-semibold text-emerald-800">
                      <div className="flex items-center justify-between">
                        <span>{group.category}</span>
                        <span className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500">
                          Ac/Kapat
                        </span>
                      </div>
                    </summary>
                    <div className="mt-4 grid gap-3">
                      {group.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-semibold">{item.name}</p>
                            <p className="text-xs text-slate-500">{item.category}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <label className="flex items-center gap-2">
                              <span className="text-slate-500">Fiyat</span>
                              <input
                                type="number"
                                min={0}
                                value={item.price}
                                onChange={(event) =>
                                  handlePriceChange(event.target.value, (price) =>
                                    setCorporateMenuItemPrice(item.id, price)
                                  )
                                }
                                className="w-24 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                              />
                            </label>
                            <label className="flex items-center gap-2">
                              <span className="text-slate-500">Indirim %</span>
                              <input
                                type="number"
                                min={0}
                                max={60}
                                value={Math.round(item.discountRate * 100)}
                                onChange={(event) =>
                                  handleRateChange(event.target.value, (rate) =>
                                    setCorporateMenuItemDiscount(item.id, rate)
                                  )
                                }
                                className="w-20 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm"
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] border border-emerald-100 bg-white/90 p-6">
              <h3 className="text-lg font-semibold text-emerald-800">
                Hizli Erisim
              </h3>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.3em]">
                <Link
                  href="#masa-guncelleme"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-white"
                >
                  Masa Guncelleme
                </Link>
                <Link
                  href="#masa-duzenleme"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-white"
                >
                  Masa Duzenleme
                </Link>
                <Link
                  href="#urun-guncelleme"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-white"
                >
                  Urun Guncelleme
                </Link>
                <Link
                  href="#menu-guncelleme"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-white"
                >
                  Menu & Siparis
                </Link>
                <Link
                  href="#kurumsal-menu-guncelleme"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-white"
                >
                  Kurumsal Menu
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
