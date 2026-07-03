import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

const LOCAL_KEY = "sw_guest_cart";

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeLocal(items) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]); // [{productId, qty}]
  const [details, setDetails] = useState([]); // server-provided details
  const [coupon, setCoupon] = useState(null);
  const [totals, setTotals] = useState({
    itemsPrice: 0,
    discountAmount: 0,
    taxPrice: 0,
    shippingPrice: 0,
    totalPrice: 0,
  });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (user) {
      setLoading(true);
      try {
        const { data } = await api.get("/cart");
        setDetails(data.items);
        setCoupon(data.coupon);
        setTotals(data.totals);
        setItems(data.items.map((i) => ({ productId: i.productId, qty: i.qty })));
      } finally {
        setLoading(false);
      }
    } else {
      const local = readLocal();
      setItems(local);
      // No price details for guest (the product cards already display them)
      setDetails(
        local.map((i) => ({
          productId: i.productId,
          qty: i.qty,
          lineTotal: 0,
        }))
      );
      setTotals({
        itemsPrice: 0,
        discountAmount: 0,
        taxPrice: 0,
        shippingPrice: 0,
        totalPrice: 0,
      });
      setCoupon(null);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Merge guest cart into server cart on login
  useEffect(() => {
    const merge = async () => {
      const guest = readLocal();
      if (user && guest.length) {
        for (const g of guest) {
          try {
            await api.post("/cart", { productId: g.productId, qty: g.qty });
          } catch (e) {
            /* ignore (out of stock etc.) */
          }
        }
        localStorage.removeItem(LOCAL_KEY);
        refresh();
      }
    };
    merge();
  }, [user, refresh]);

  const addItem = async (productId, qty = 1) => {
    if (user) {
      const { data } = await api.post("/cart", { productId, qty });
      setDetails(data.items);
      setCoupon(data.coupon);
      setTotals(data.totals);
      setItems(data.items.map((i) => ({ productId: i.productId, qty: i.qty })));
    } else {
      const local = readLocal();
      const existing = local.find((i) => i.productId === productId);
      if (existing) existing.qty = Math.min(existing.qty + qty, 99);
      else local.push({ productId, qty });
      writeLocal(local);
      setItems(local);
    }
  };

  const updateQty = async (productId, qty) => {
    if (user) {
      const { data } = await api.patch(`/cart/${productId}`, { qty });
      setDetails(data.items);
      setCoupon(data.coupon);
      setTotals(data.totals);
    } else {
      const local = readLocal().map((i) =>
        i.productId === productId ? { ...i, qty } : i
      );
      writeLocal(local);
      setItems(local);
    }
  };

  const removeItem = async (productId) => {
    if (user) {
      const { data } = await api.delete(`/cart/${productId}`);
      setDetails(data.items);
      setCoupon(data.coupon);
      setTotals(data.totals);
    } else {
      const local = readLocal().filter((i) => i.productId !== productId);
      writeLocal(local);
      setItems(local);
    }
  };

  const clear = async () => {
    if (user) {
      const { data } = await api.delete("/cart");
      setDetails(data.items);
      setCoupon(data.coupon);
      setTotals(data.totals);
    } else {
      localStorage.removeItem(LOCAL_KEY);
      setItems([]);
    }
  };

  const applyCoupon = async (code) => {
    const { data } = await api.post("/cart/coupon", { code });
    setDetails(data.items);
    setCoupon(data.coupon);
    setTotals(data.totals);
    return data;
  };

  const removeCoupon = async () => {
    const { data } = await api.delete("/cart/coupon");
    setDetails(data.items);
    setCoupon(data.coupon);
    setTotals(data.totals);
  };

  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        details,
        coupon,
        totals,
        count,
        loading,
        addItem,
        updateQty,
        removeItem,
        clear,
        applyCoupon,
        removeCoupon,
        refresh,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
