"use client";

import { useMemo, useState } from "react";
import { useCafe } from "../CafeContext";

const categoryOrder: MenuItem["category"][] = [
  "Kahveler",
  "Tatlılar",
  "Yemekler",
  "Sıcak İçecekler",
  "Soğuk İçecekler",
];

export default function MenuPage() {
  const {
    selectedTable,
    cart,
    addItem,
    removeItem,
    earlyOrder,
    setEarlyOrder,
    earlyOrderDiscountRate,
    menuItems,
    subtotal,
    discount,
    total,
    clearCart,
    setTableStatus,
  } = useCafe();
  const [showConfirmation, setShowConfirmation] = useState(false);

  const groupedMenu = useMemo(() => {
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


  const handleConfirm = async () => {
    if (!selectedTable || cart.length === 0) {
      console.log("siparis-eksik", { selectedTable, cart });
      return;
    }

    const message = `Masa ${selectedTable} icin toplam ${total} tutarinda siparis verildi (${earlyOrder ? "%10 indirim uygulandi" : "%10 indirim uygulanmadi"})`;

    console.log(message, {
      selectedTable,
      cart,
      subtotal,
      discount,
      total,
      earlyOrder,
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
    setTableStatus(selectedTable, "occupied");
    clearCart();
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
          Menu ve Siparis
        </p>
        <h2 className="text-2xl font-semibold">Kategorilere Gore Menu</h2>
        <p className="text-sm text-slate-500">
          Sepete eklediginiz urunler ve erken siparis tercihi tum sayfalarda
          saklanir.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-emerald-100 bg-white/90 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
              Normal Menu
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Gunluk menu urunleri.
            </p>
          </div>

          {groupedMenu.map((group, index) => (
            <details
              key={group.category}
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
              checked={earlyOrder}
              onChange={(event) => setEarlyOrder(event.target.checked)}
            />
            <span>
              <span className="block font-semibold">
                %{Math.round(earlyOrderDiscountRate * 100)} Erken Siparis
                Indirimi
              </span>
              <span className="block text-xs text-slate-500">
                Gitmeden once siparis vererek indirimden yararlanin.
              </span>
            </span>
          </label>

          <div className="rounded-2xl border border-emerald-100 bg-white px-4 py-4 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Ara Toplam</span>
              <span>{subtotal} TL</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-emerald-700">
              <span>Erken Siparis Indirimi</span>
              <span>-{discount} TL</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-base font-semibold">
              <span>Toplam</span>
              <span>{total} TL</span>
            </div>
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
