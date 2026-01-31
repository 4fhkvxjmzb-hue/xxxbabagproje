"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type CartItem = {
  id: number;
  name: string;
  price: number;
  category: string;
  quantity: number;
};

type TableStatus = "available" | "occupied";

type TableInfo = {
  id: number;
  seats: number;
};

type MenuCategory =
  | "Kahveler"
  | "Tatlılar"
  | "Yemekler"
  | "Sıcak İçecekler"
  | "Soğuk İçecekler";

type MenuItem = {
  id: number;
  name: string;
  price: number;
  category: MenuCategory;
  discountRate: number;
};

type CafeContextValue = {
  selectedTable: number | null;
  setSelectedTable: (tableId: number | null) => void;
  tableStatus: Record<number, TableStatus>;
  setTableStatus: (tableId: number, status: TableStatus) => void;
  tables: TableInfo[];
  addTable: (seats: number) => void;
  removeTable: (tableId: number) => void;
  updateTableSeats: (tableId: number, seats: number) => void;
  menuItems: MenuItem[];
  setMenuItemPrice: (itemId: number, price: number) => void;
  setMenuItemDiscount: (itemId: number, discountRate: number) => void;
  addMenuItem: (item: Omit<MenuItem, "id">) => void;
  corporateMenuItems: MenuItem[];
  setCorporateMenuItemPrice: (itemId: number, price: number) => void;
  setCorporateMenuItemDiscount: (itemId: number, discountRate: number) => void;
  cart: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (itemId: number) => void;
  clearCart: () => void;
  earlyOrder: boolean;
  setEarlyOrder: (value: boolean) => void;
  earlyOrderDiscountRate: number;
  setEarlyOrderDiscountRate: (value: number) => void;
  corporateDiscountRate: number;
  setCorporateDiscountRate: (value: number) => void;
  subtotal: number;
  discount: number;
  total: number;
};

const CafeContext = createContext<CafeContextValue | null>(null);

export function CafeProvider({ children }: { children: React.ReactNode }) {
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [tables, setTables] = useState<TableInfo[]>([
    { id: 1, seats: 2 },
    { id: 2, seats: 4 },
    { id: 3, seats: 2 },
    { id: 4, seats: 6 },
    { id: 5, seats: 4 },
    { id: 6, seats: 2 },
  ]);
  const [tableStatus, setTableStatusState] = useState<Record<number, TableStatus>>({
    1: "available",
    2: "occupied",
    3: "available",
    4: "occupied",
    5: "available",
    6: "available",
  });
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: 1, name: "Filtre Kahve", price: 80, category: "Kahveler", discountRate: 0 },
    { id: 2, name: "Latte", price: 95, category: "Kahveler", discountRate: 0 },
    { id: 3, name: "Americano", price: 90, category: "Kahveler", discountRate: 0 },
    { id: 4, name: "Cappuccino", price: 95, category: "Kahveler", discountRate: 0 },
    { id: 5, name: "Mocha", price: 100, category: "Kahveler", discountRate: 0 },
    { id: 6, name: "Cheesecake", price: 120, category: "Tatlılar", discountRate: 0 },
    { id: 7, name: "Brownie", price: 110, category: "Tatlılar", discountRate: 0 },
    { id: 8, name: "San Sebastian", price: 135, category: "Tatlılar", discountRate: 0 },
    { id: 9, name: "Kulup Sandvic", price: 150, category: "Yemekler", discountRate: 0 },
    { id: 10, name: "Avokadolu Tost", price: 140, category: "Yemekler", discountRate: 0 },
    { id: 11, name: "Sebzeli Kase", price: 130, category: "Yemekler", discountRate: 0 },
    { id: 12, name: "Cay", price: 60, category: "Sıcak İçecekler", discountRate: 0 },
    { id: 13, name: "Salep", price: 85, category: "Sıcak İçecekler", discountRate: 0 },
    { id: 14, name: "Sıcak Cikolata", price: 90, category: "Sıcak İçecekler", discountRate: 0 },
    { id: 15, name: "Limonata", price: 75, category: "Soğuk İçecekler", discountRate: 0 },
    { id: 16, name: "Buzlu Americano", price: 95, category: "Soğuk İçecekler", discountRate: 0 },
    { id: 17, name: "Buzlu Latte", price: 105, category: "Soğuk İçecekler", discountRate: 0 },
  ]);
  const [corporateMenuItems, setCorporateMenuItems] = useState<MenuItem[]>([
    { id: 101, name: "Filtre Kahve", price: 75, category: "Kahveler", discountRate: 0 },
    { id: 102, name: "Latte", price: 90, category: "Kahveler", discountRate: 0 },
    { id: 103, name: "Cheesecake", price: 110, category: "Tatlılar", discountRate: 0 },
    { id: 104, name: "Kulup Sandvic", price: 140, category: "Yemekler", discountRate: 0 },
    { id: 105, name: "Sıcak Cikolata", price: 85, category: "Sıcak İçecekler", discountRate: 0 },
    { id: 106, name: "Limonata", price: 70, category: "Soğuk İçecekler", discountRate: 0 },
  ]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [earlyOrder, setEarlyOrder] = useState(false);
  const [earlyOrderDiscountRate, setEarlyOrderDiscountRate] = useState(0.1);
  const [corporateDiscountRate, setCorporateDiscountRate] = useState(0.2);

  useEffect(() => {
    const storedTables = window.localStorage.getItem("kafebaba_tables");
    const storedTableStatus = window.localStorage.getItem("kafebaba_table_status");
    if (storedTables) {
      try {
        const parsed = JSON.parse(storedTables);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTables(parsed);
        }
      } catch {
        // ignore malformed cache
      }
    }
    if (storedTableStatus) {
      try {
        const parsed = JSON.parse(storedTableStatus);
        if (parsed && typeof parsed === "object") {
          setTableStatusState(parsed);
        }
      } catch {
        // ignore malformed cache
      }
    }

    const storedMenu = window.localStorage.getItem("kafebaba_menu_items");
    const storedCorporate = window.localStorage.getItem("kafebaba_corporate_menu_items");
    if (storedMenu) {
      try {
        const parsed = JSON.parse(storedMenu);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMenuItems(parsed);
        }
      } catch {
        // ignore malformed cache
      }
    }
    if (storedCorporate) {
      try {
        const parsed = JSON.parse(storedCorporate);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCorporateMenuItems(parsed);
        }
      } catch {
        // ignore malformed cache
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("kafebaba_tables", JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    window.localStorage.setItem(
      "kafebaba_table_status",
      JSON.stringify(tableStatus)
    );
  }, [tableStatus]);

  useEffect(() => {
    window.localStorage.setItem("kafebaba_menu_items", JSON.stringify(menuItems));
  }, [menuItems]);

  useEffect(() => {
    window.localStorage.setItem(
      "kafebaba_corporate_menu_items",
      JSON.stringify(corporateMenuItems)
    );
  }, [corporateMenuItems]);

  const addItem = (item: Omit<CartItem, "quantity">) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeItem = (itemId: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.id === itemId
            ? { ...entry, quantity: Math.max(entry.quantity - 1, 0) }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const { subtotal, discount, total } = useMemo(() => {
    const sum = cart.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );
    const calculatedDiscount = earlyOrder
      ? Math.round(sum * earlyOrderDiscountRate)
      : 0;
    return {
      subtotal: sum,
      discount: calculatedDiscount,
      total: Math.max(sum - calculatedDiscount, 0),
    };
  }, [cart, earlyOrder, earlyOrderDiscountRate]);

  const setTableStatus = (tableId: number, status: TableStatus) => {
    setTableStatusState((prev) => ({ ...prev, [tableId]: status }));
  };

  const addTable = (seats: number) => {
    setTables((prev) => {
      const nextId =
        prev.reduce((maxId, table) => Math.max(maxId, table.id), 0) + 1;
      return [...prev, { id: nextId, seats }];
    });
    setTableStatusState((prev) => {
      const nextId =
        Object.keys(prev)
          .map((key) => Number(key))
          .reduce((maxId, id) => Math.max(maxId, id), 0) + 1;
      return { ...prev, [nextId]: "available" };
    });
  };

  const removeTable = (tableId: number) => {
    setTables((prev) => prev.filter((table) => table.id !== tableId));
    setTableStatusState((prev) => {
      const next = { ...prev };
      delete next[tableId];
      return next;
    });
    setSelectedTable((prev) => (prev === tableId ? null : prev));
  };

  const updateTableSeats = (tableId: number, seats: number) => {
    setTables((prev) =>
      prev.map((table) => (table.id === tableId ? { ...table, seats } : table))
    );
  };

  const setMenuItemPrice = (itemId: number, price: number) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, price } : item))
    );
  };

  const setMenuItemDiscount = (itemId: number, discountRate: number) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, discountRate } : item
      )
    );
  };

  const addMenuItem = (item: Omit<MenuItem, "id">) => {
    setMenuItems((prev) => {
      const nextId = prev.reduce((maxId, entry) => Math.max(maxId, entry.id), 0) + 1;
      return [...prev, { ...item, id: nextId }];
    });
  };

  const setCorporateMenuItemPrice = (itemId: number, price: number) => {
    setCorporateMenuItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, price } : item))
    );
  };

  const setCorporateMenuItemDiscount = (
    itemId: number,
    discountRate: number
  ) => {
    setCorporateMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, discountRate } : item
      )
    );
  };

  const value = useMemo(
    () => ({
      selectedTable,
      setSelectedTable,
      tableStatus,
      setTableStatus,
      tables,
      addTable,
      removeTable,
      updateTableSeats,
      menuItems,
      setMenuItemPrice,
      setMenuItemDiscount,
      addMenuItem,
      corporateMenuItems,
      setCorporateMenuItemPrice,
      setCorporateMenuItemDiscount,
      cart,
      addItem,
      removeItem,
      clearCart,
      earlyOrder,
      setEarlyOrder,
      earlyOrderDiscountRate,
      setEarlyOrderDiscountRate,
      corporateDiscountRate,
      setCorporateDiscountRate,
      subtotal,
      discount,
      total,
    }),
    [
      selectedTable,
      tableStatus,
      tables,
      menuItems,
      corporateMenuItems,
      cart,
      earlyOrder,
      earlyOrderDiscountRate,
      corporateDiscountRate,
      subtotal,
      discount,
      total,
    ]
  );

  return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}

export function useCafe() {
  const context = useContext(CafeContext);
  if (!context) {
    throw new Error("useCafe must be used within CafeProvider");
  }
  return context;
}
