"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  DEMO_DATA_VERSION,
  demoClients,
  demoProducts,
  type DemoClient,
  type DemoProduct,
} from "@/lib/demoData";

type CartLine = {
  productId: string;
  qty: number;
  unitPrice: number;
};

export type CartLineView = {
  product: DemoProduct;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

type DemoStoreState = {
  products: DemoProduct[];
  clients: DemoClient[];
  cart: CartLine[];
  cartView: CartLineView[];
  addToCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  setUnitPrice: (productId: string, unitPrice: number) => void;
  addClient: (data: { nombre: string; telefono: string; email?: string }) => DemoClient;
  updateClient: (id: string, data: { nombre: string; telefono: string; email?: string }) => void;
  clearCart: () => void;
  checkout: () => {
    folio: string;
    createdAt: string;
    lines: CartLineView[];
  };
};

const DemoStoreContext = createContext<DemoStoreState | null>(null);

function safeParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<DemoProduct[]>(demoProducts);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [clients, setClients] = useState<DemoClient[]>(demoClients);

  useEffect(() => {
    const currentVersion = window.localStorage.getItem("mxr_demo_version");
    if (currentVersion !== String(DEMO_DATA_VERSION)) {
      window.localStorage.setItem("mxr_demo_version", String(DEMO_DATA_VERSION));
      window.localStorage.setItem("mxr_products", JSON.stringify(demoProducts));
      window.localStorage.setItem("mxr_cart", JSON.stringify([]));
      window.localStorage.setItem("mxr_clients", JSON.stringify(demoClients));
    }

    const p = safeParse<DemoProduct[]>(window.localStorage.getItem("mxr_products"));
    const c = safeParse<CartLine[]>(window.localStorage.getItem("mxr_cart"));
    const cl = safeParse<DemoClient[]>(window.localStorage.getItem("mxr_clients"));

    setTimeout(() => {
      if (p && Array.isArray(p) && p.length > 0) setProducts(p);
      if (c && Array.isArray(c)) setCart(c);
      if (cl && Array.isArray(cl) && cl.length > 0) setClients(cl);
    }, 0);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("mxr_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    window.localStorage.setItem("mxr_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    window.localStorage.setItem("mxr_clients", JSON.stringify(clients));
  }, [clients]);

  const cartView = useMemo<CartLineView[]>(() => {
    return cart
      .map((l) => {
        const product = products.find((p) => p.id === l.productId);
        if (!product) return null;
        const lineTotal = Math.round((l.qty * l.unitPrice + Number.EPSILON) * 100) / 100;
        return { product, qty: l.qty, unitPrice: l.unitPrice, lineTotal };
      })
      .filter(Boolean) as CartLineView[];
  }, [cart, products]);

  const api = useMemo<DemoStoreState>(() => {
    function addToCart(productId: string) {
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      setCart((prev) => {
        const existing = prev.find((l) => l.productId === productId);
        if (!existing) {
          return [...prev, { productId, qty: 1, unitPrice: product.precio }];
        }
        return prev.map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + 1 } : l,
        );
      });
    }

    function setQty(productId: string, qty: number) {
      const safeQty = Number.isFinite(qty) ? Math.max(0, Math.floor(qty)) : 0;
      setCart((prev) =>
        prev
          .map((l) => (l.productId === productId ? { ...l, qty: safeQty } : l))
          .filter((l) => l.qty > 0),
      );
    }

    function setUnitPrice(productId: string, unitPrice: number) {
      const safe = Number.isFinite(unitPrice) ? Math.max(0, unitPrice) : 0;
      setCart((prev) =>
        prev.map((l) => (l.productId === productId ? { ...l, unitPrice: safe } : l)),
      );
    }

    function clearCart() {
      setCart([]);
    }

    function addClient(data: { nombre: string; telefono: string; email?: string }) {
      const createdAt = new Date().toISOString();
      const client: DemoClient = {
        id: `c-${createdAt.replaceAll(":", "").replaceAll("-", "")}-${Math.floor(
          Math.random() * 9000 + 1000,
        )}`,
        nombre: data.nombre.trim(),
        telefono: data.telefono.trim(),
        email: data.email?.trim() ?? "",
      };
      setClients((prev) => [client, ...prev]);
      return client;
    }

    function updateClient(
      id: string,
      data: { nombre: string; telefono: string; email?: string },
    ) {
      setClients((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                nombre: data.nombre.trim(),
                telefono: data.telefono.trim(),
                email: data.email?.trim() ?? "",
              }
            : c,
        ),
      );
    }

    function checkout() {
      const createdAt = new Date().toISOString();
      const folio = `VTA-${createdAt.slice(0, 10).replaceAll("-", "")}-${Math.floor(
        Math.random() * 9000 + 1000,
      )}`;

      const lines = cartView;

      setProducts((prev) => {
        return prev.map((p) => {
          const line = cart.find((l) => l.productId === p.id);
          if (!line) return p;
          const newStock = Math.max(0, p.stock - line.qty);
          return { ...p, stock: newStock };
        });
      });
      setCart([]);

      return { folio, createdAt, lines };
    }

    return {
      products,
      clients,
      cart,
      cartView,
      addToCart,
      setQty,
      setUnitPrice,
      addClient,
      updateClient,
      clearCart,
      checkout,
    };
  }, [products, clients, cart, cartView]);

  return <DemoStoreContext.Provider value={api}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error("useDemoStore must be used within DemoStoreProvider");
  return ctx;
}
