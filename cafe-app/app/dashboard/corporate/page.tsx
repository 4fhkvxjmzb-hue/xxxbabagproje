"use client";

import { useMemo, useState } from "react";
import { useCafe } from "../CafeContext";

const categoryOrder = [
  "Kahveler",
  "Tatlılar",
  "Yemekler",
  "Sıcak İçecekler",
  "Soğuk İçecekler",
];

const corporateMinItems = 60;

export default function CorporateMenuPage() {
  const {
    selectedTable,
    cart,
    addItem,
    removeItem,
    subtotal,
    clearCart,
    corporateDiscountRate,
    corporateMenuItems,
  } = useCafe();
  const [corporateDiscount, setCorporateDiscount] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const groupedCorporateMenu = useMemo(() => {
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

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const discount = corporateDiscount
    ? Math.round(subtotal * corporateDiscountRate)
    : 0;
  const total = Math.max(subtotal - discount, 0);

  const handleConfirm = async () => {
    if (!selectedTable || cart.length === 0) {
      console.log("siparis-eksik", { selectedTable, cart });
      return;
    }

    const message = `Masa ${selectedTable} icin toplam ${total} tutarinda kurumsal siparis verildi (${corporateDiscount ? `%${Math.round(corporateDiscountRate * 100)} indirim uygulandi` : `%${Math.round(corporateDiscountRate * 100)} indirim uygulanmadi`})`;

    console.log(message, {
      selectedTable,
      cart,
      subtotal,
      discount,
      total,
      corporateDiscount,
      totalItems,
    });

    try {
      await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
    } catch (error) {
      console.log("log-api-hatasi", error);
    }

    setShowConfirmation(true);
    clearCart();
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
          Kurumsal Menu
        </p>
        <h2 className="text-2xl font-semibold">Kurumsal Siparis Paneli</h2>
        <p className="text-sm text-slate-500">
          Kurumsal siparisler icin ozel fiyatlar ve min siparis kosulu.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-4">
          {groupedCorporateMenu.map((group, index) => (
            <details
              key={`corp-${group.category}`}
              className="rounded-2xl border border-emerald-100 bg-white/90 p-4"
              open={index === 0}
            >
              <summary className="cursor-pointer list-none text-lg font-semibold text-emerald-800">
                <div className="flex items-center justify-between">
                  <span>{group.category}</span>
                  <span className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-500">
                    Ac/Kapat
                  </span>
                </div>
              </summary>
              <div className="mt-4 grid gap-3">
                {group.items.map((item) => {
                  const cartItem = cart.find((entry) => entry.id === item.id);
                  const itemDiscount = item.discountRate ?? 0;
                  const effectivePrice = Math.round(
                    item.price * (1 - itemDiscount)
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-base font-semibold">{item.name}</p>
                        <p className="text-xs text-slate-500">
                          {effectivePrice} TL
                          {itemDiscount > 0 ? (
                            <span className="ml-2 text-[10px] uppercase tracking-[0.3em] text-emerald-600">
                              %{Math.round(itemDiscount * 100)} indirim
                            </span>
                          ) : null}
                        </p>
                        {itemDiscount > 0 ? (
                          <p className="text-[10px] text-slate-400 line-through">
                            {item.price} TL
                          </p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="h-9 w-9 rounded-full border border-emerald-200 text-emerald-700 transition hover:bg-emerald-50"
                        >
                          -
                        </button>
                        <span className="min-w-[2rem] text-center text-sm font-semibold">
                          {cartItem?.quantity ?? 0}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addItem({
                              id: item.id,
                              name: item.name,
                              price: effectivePrice,
                              category: item.category,
                            })
                          }
                          className="h-9 w-9 rounded-full bg-emerald-600 text-white transition hover:bg-emerald-700"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </details>
          ))}
        </section>

        <aside className="space-y-4 rounded-3xl border border-emerald-100 bg-emerald-50/60 p-5">
          <div className="rounded-2xl border border-emerald-100 bg-white px-4 py-3 text-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-emerald-600">
              Secili Masa
            </p>
            <p className="mt-2 text-base font-semibold">
              {selectedTable ? `Masa ${selectedTable}` : "Secim yok"}
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-white px-4 py-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-emerald-300 text-emerald-600"
              checked={corporateDiscount}
              onChange={(event) => setCorporateDiscount(event.target.checked)}
            />
            <span>
              <span className="block font-semibold">
                %{Math.round(corporateDiscountRate * 100)} Kurumsal Siparis
                Indirimi
              </span>
              <span className="block text-xs text-slate-500">
                Minimum {corporateMinItems} adet siparis kosulu.
              </span>
            </span>
          </label>

          <div className="rounded-2xl border border-emerald-100 bg-white px-4 py-4 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Ara Toplam</span>
              <span>{subtotal} TL</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-emerald-700">
              <span>Kurumsal Indirim</span>
              <span>-{discount} TL</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-base font-semibold">
              <span>Toplam</span>
              <span>{total} TL</span>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Sepette {totalItems} adet urun var.
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Siparisi Onayla
          </button>

          <p className="text-xs text-slate-500">
            Sepet bos veya masa secilmemis ise siparis verilemez.
          </p>
        </aside>
      </div>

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
