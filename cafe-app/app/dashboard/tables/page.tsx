"use client";

import Link from "next/link";
import { useState } from "react";
import { useCafe } from "../CafeContext";

export default function TablesPage() {
  const {
    selectedTable,
    setSelectedTable,
    tableStatus,
    setTableStatus,
    tables,
    cart,
    subtotal,
    earlyOrder,
    discount,
    total,
    clearCart,
  } = useCafe();

  const handleSelect = (table: Table) => {
    const status = tableStatus[table.id] ?? "available";
    if (status === "occupied") {
      return;
    }
    setSelectedTable(table.id);
    console.log("masa-secildi", { tableId: table.id });
  };

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
          Masa Yonetimi
        </p>
        <h2 className="text-2xl font-semibold">Canli Masa Gorunumu</h2>
        <p className="text-sm text-slate-500">
          Bos masalar yesil, dolu masalar kirmizi gorunur. Masa secimi menu
          sayfasina aktarilir.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {tables.map((table) => {
          const isSelected = selectedTable === table.id;
          const status = tableStatus[table.id] ?? "available";
          const isAvailable = status === "available";
          return (
            <button
              key={table.id}
              type="button"
              onClick={() => handleSelect(table)}
              className={`flex h-28 flex-col items-center justify-center rounded-2xl border text-sm font-semibold transition-all ${
                isAvailable
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900 hover:-translate-y-0.5 hover:shadow-md"
                  : "cursor-not-allowed border-rose-200 bg-rose-50 text-rose-400"
              } ${
                isSelected
                  ? "ring-2 ring-emerald-500 ring-offset-2"
                  : ""
              }`}
            >
              <span className="text-xs uppercase tracking-[0.3em]">
                Masa {table.id}
              </span>
              <span className="mt-2 text-lg">
                {isAvailable ? "Bos" : "Dolu"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                {table.seats} Kisi
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        {selectedTable
          ? `Secili Masa: ${selectedTable}`
          : "Henuz bir masa secilmedi."}
      </div>

      {selectedTable ? (
        <div className="rounded-3xl border border-emerald-100 bg-white/90 p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
                Siparis Ver
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Secili masaya ait siparis ozeti.
              </p>
            </div>
            <Link
              href="/dashboard/menu"
              className="inline-flex rounded-full border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-800 transition hover:bg-emerald-50"
            >
              Menuye Git
            </Link>
          </div>

          {cart.length > 0 ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm">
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
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Ara Toplam</span>
                  <span>{subtotal} TL</span>
                </div>
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Erken Siparis Indirimi</span>
                  <span>-{discount} TL</span>
                </div>
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Toplam</span>
                  <span>{total} TL</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const status = tableStatus[selectedTable] ?? "available";
                  if (status === "occupied") {
                    setErrorMessage("Bu masa dolu, siparis veremezsiniz.");
                    return;
                  }
                  setErrorMessage("");
                  console.log("siparis-verildi", {
                    tableId: selectedTable,
                    cart,
                    subtotal,
                    discount,
                    total,
                    earlyOrder,
                  });
                  setTableStatus(selectedTable, "occupied");
                  clearCart();
                  setShowConfirmation(true);
                }}
                className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Siparisi Ver
              </button>
              {errorMessage ? (
                <p className="text-sm text-rose-600">{errorMessage}</p>
              ) : null}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm text-slate-600">
              Sepette urun yok. Menuye gidip urun ekleyin.
            </div>
          )}
        </div>
      ) : null}

      {showConfirmation ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Siparis Onayi
            </p>
            <h3 className="mt-3 text-2xl font-semibold">
              Siparisiniz Alindi
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {selectedTable
                ? `Masa ${selectedTable} icin siparis hazirlaniyor.`
                : "Siparisiniz hazirlaniyor."}
            </p>
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="mt-6 w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Tamam
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
