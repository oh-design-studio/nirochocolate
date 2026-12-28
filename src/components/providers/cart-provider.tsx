"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CheckoutItemInput } from "@/lib/pricing";

export interface CartItem {
  id: string;
  title: string;
  pricePaise: number;
  priceFormatted: string;
  quantity: number;
  image: string;
  href: string;
  subtitle?: string;
  checkoutInput?: CheckoutItemInput;
}

export interface PriceSyncItem {
  itemType: "product" | "gift_card" | "subscription";
  slug: string;
  unitPricePaise: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalPaise: number;
  orderNote: string;
  isCartOpen: boolean;
  paidInOtherTabMessage: string | null;
  dismissPaidInOtherTabMessage: () => void;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  setOrderNote: (note: string) => void;
  syncItemPrices: (updates: PriceSyncItem[]) => void;
  clearCart: (options?: { markPaid?: boolean; orderNumber?: string }) => void;
}

const STORAGE_KEY = "jenwey_cart_v1";
const NOTE_STORAGE_KEY = "jenwey_cart_note_v1";
const PAID_SYNC_KEY = "jenwey_cart_paid_sync_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function formatPaiseToInr(paise: number): string {
  const rupees = paise / 100;
  return `₹${rupees.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Global client cart state with localStorage persistence, cross-tab sync, and drawer visibility. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderNote, setOrderNoteState] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [paidInOtherTabMessage, setPaidInOtherTabMessage] = useState<
    string | null
  >(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
      const savedNote = window.localStorage.getItem(NOTE_STORAGE_KEY);
      if (savedNote) {
        setOrderNoteState(savedNote);
      }

      const url = new URL(window.location.href);
      if (url.searchParams.get("openCart") === "1") {
        setIsCartOpen(true);
        url.searchParams.delete("openCart");
        window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
      }
    } catch {
      // Ignore invalid or inaccessible storage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors
    }
  }, [items, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(NOTE_STORAGE_KEY, orderNote);
    } catch {
      // Ignore storage write errors
    }
  }, [orderNote, isHydrated]);

  // Keep cart state synchronized across browser tabs (prevents stale checkout after paying in another tab)
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.storageArea !== window.localStorage) return;

      if (event.key === PAID_SYNC_KEY && event.newValue) {
        let orderLabel = "";
        try {
          const parsed = JSON.parse(event.newValue) as {
            orderNumber?: string | null;
          };
          if (parsed?.orderNumber) {
            orderLabel = ` (Order ${parsed.orderNumber})`;
          }
        } catch {
          // Ignore malformed payload
        }
        setItems([]);
        setOrderNoteState("");
        setPaidInOtherTabMessage(
          `Your order${orderLabel} was just completed in another tab.`
        );
        return;
      }

      if (event.key === STORAGE_KEY) {
        try {
          const parsed = event.newValue ? JSON.parse(event.newValue) : [];
          setItems(Array.isArray(parsed) ? parsed : []);
        } catch {
          setItems([]);
        }
        return;
      }

      if (event.key === NOTE_STORAGE_KEY) {
        setOrderNoteState(event.newValue ?? "");
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const dismissPaidInOtherTabMessage = useCallback(
    () => setPaidInOtherTabMessage(null),
    []
  );
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback((incoming: CartItem) => {
    setPaidInOtherTabMessage(null);
    setItems((prev) => {
      const existing = prev.find((item) => item.id === incoming.id);
      if (existing) {
        return prev.map((item) =>
          item.id === incoming.id
            ? { ...item, quantity: Math.min(20, item.quantity + incoming.quantity) }
            : item
        );
      }
      return [...prev, incoming];
    });
    setIsCartOpen(true);
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.min(20, quantity) } : item
      )
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setOrderNote = useCallback((note: string) => {
    setOrderNoteState(note.slice(0, 500));
  }, []);

  const syncItemPrices = useCallback((updates: PriceSyncItem[]) => {
    if (updates.length === 0) return;
    const productPriceBySlug = new Map<string, number>();
    for (const update of updates) {
      if (
        update.itemType === "product" &&
        Number.isSafeInteger(update.unitPricePaise) &&
        update.unitPricePaise > 0
      ) {
        productPriceBySlug.set(update.slug, update.unitPricePaise);
      }
    }
    if (productPriceBySlug.size === 0) return;

    setItems((prev) => {
      let changed = false;
      const next = prev.map((item) => {
        let slug: string | null = null;
        if (item.checkoutInput?.itemType === "product") {
          slug = item.checkoutInput.slug;
        } else if (item.href.startsWith("/shop/")) {
          slug = item.href.replace("/shop/", "").split("?")[0] || null;
        }
        if (!slug) return item;

        const updatedPaise = productPriceBySlug.get(slug);
        if (updatedPaise === undefined || updatedPaise === item.pricePaise) {
          return item;
        }
        changed = true;
        return {
          ...item,
          pricePaise: updatedPaise,
          priceFormatted: formatPaiseToInr(updatedPaise),
        };
      });
      return changed ? next : prev;
    });
  }, []);

  const clearCart = useCallback(
    (options?: { markPaid?: boolean; orderNumber?: string }) => {
      setItems([]);
      setOrderNoteState("");
      setPaidInOtherTabMessage(null);
      if (options?.markPaid) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
          window.localStorage.setItem(NOTE_STORAGE_KEY, "");
          window.localStorage.setItem(
            PAID_SYNC_KEY,
            JSON.stringify({
              paidAt: Date.now(),
              orderNumber: options.orderNumber ?? null,
            })
          );
        } catch {
          // Ignore storage write errors
        }
      }
    },
    []
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalPaise = useMemo(
    () => items.reduce((sum, item) => sum + item.pricePaise * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotalPaise,
      orderNote,
      isCartOpen,
      paidInOtherTabMessage,
      dismissPaidInOtherTabMessage,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      setOrderNote,
      syncItemPrices,
      clearCart,
    }),
    [
      items,
      totalCount,
      subtotalPaise,
      orderNote,
      isCartOpen,
      paidInOtherTabMessage,
      dismissPaidInOtherTabMessage,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      setOrderNote,
      syncItemPrices,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
