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

export type CotizacionLine = {
  productId: string;
  sku: string;
  nombre: string;
  presentacion: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export type Cotizacion = {
  id: string;
  folio: string;
  createdAt: string;
  fecha: string;
  clientId: string;
  clienteNombre: string;
  clienteTelefono: string;
  contacto: string;
  subtotal: number;
  iva: number;
  total: number;
  lines: CotizacionLine[];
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
  cotizaciones: Cotizacion[];
  addToCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  setUnitPrice: (productId: string, unitPrice: number) => void;
  addClient: (data: {
    nombre: string;
    telefono: string;
    email?: string;
    tipo?: "no_factura" | "factura";
  }) => DemoClient;
  updateClient: (id: string, data: {
    nombre: string;
    telefono: string;
    email?: string;
    tipo?: "no_factura" | "factura";
    aliases?: string[];
  }) => void;
  ensureNoFacturaClient: (data: { telefono?: string; nombre?: string }) => DemoClient;
  deleteClients: (ids: string[]) => void;
  addCotizacion: (data: Omit<Cotizacion, "id">) => Cotizacion;
  updateCotizacion: (id: string, patch: Partial<Omit<Cotizacion, "id">>) => void;
  deleteCotizacion: (id: string) => void;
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

function phoneNorm(value: string) {
  return value.replace(/\D/g, "");
}

function datePartsMexico(isoOrNow?: string) {
  const d = isoOrNow ? new Date(isoOrNow) : new Date();
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = fmt.formatToParts(d);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const yyyy = map.year;
  const mm = map.month;
  const dd = map.day;
  const hh = map.hour;
  const min = map.minute;
  return {
    yyyy,
    mm,
    dd,
    hh,
    min,
    ymd: `${yyyy}-${mm}-${dd}`,
    display: `${mm}/${dd}-${hh}:${min}`,
  };
}

function alphaSuffix(n: number) {
  const idx = Math.floor((n - 1) / 999);
  const num = ((n - 1) % 999) + 1;
  const letters: string[] = [];
  let x = idx;
  do {
    letters.unshift(String.fromCharCode(65 + (x % 26)));
    x = Math.floor(x / 26) - 1;
  } while (x >= 0);
  return `${letters.join("")}${String(num).padStart(3, "0")}`;
}

function nextMostradorFolio() {
  const dp = datePartsMexico();
  const key = `mxr_mo_counter_${dp.ymd}`;
  const current = Number(window.localStorage.getItem(key) ?? "0");
  const next = Number.isFinite(current) ? current + 1 : 1;
  window.localStorage.setItem(key, String(next));
  return `${dp.display}-MO-${alphaSuffix(next)}`;
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<DemoProduct[]>(demoProducts);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [clients, setClients] = useState<DemoClient[]>(demoClients);
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);

  useEffect(() => {
    const currentVersion = window.localStorage.getItem("mxr_demo_version");
    if (currentVersion !== String(DEMO_DATA_VERSION)) {
      window.localStorage.setItem("mxr_demo_version", String(DEMO_DATA_VERSION));
      window.localStorage.setItem("mxr_products", JSON.stringify(demoProducts));
      window.localStorage.setItem("mxr_cart", JSON.stringify([]));
      window.localStorage.setItem("mxr_clients", JSON.stringify(demoClients));
      window.localStorage.setItem("mxr_cotizaciones", JSON.stringify([]));
    }

    const p = safeParse<DemoProduct[]>(window.localStorage.getItem("mxr_products"));
    const c = safeParse<CartLine[]>(window.localStorage.getItem("mxr_cart"));
    const cl = safeParse<DemoClient[]>(window.localStorage.getItem("mxr_clients"));
    const cz = safeParse<Cotizacion[]>(window.localStorage.getItem("mxr_cotizaciones"));

    setTimeout(() => {
      if (p && Array.isArray(p) && p.length > 0) setProducts(p);
      if (c && Array.isArray(c)) setCart(c);
      if (cl && Array.isArray(cl) && cl.length > 0) setClients(cl);
      if (cz && Array.isArray(cz)) setCotizaciones(cz);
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

  useEffect(() => {
    window.localStorage.setItem("mxr_cotizaciones", JSON.stringify(cotizaciones));
  }, [cotizaciones]);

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

    function addClient(data: {
      nombre: string;
      telefono: string;
      email?: string;
      tipo?: "no_factura" | "factura";
    }) {
      const createdAt = new Date().toISOString();
      const telefono = data.telefono.trim();
      const telefonoNorm = phoneNorm(telefono);
      const client: DemoClient = {
        id: `c-${createdAt.replaceAll(":", "").replaceAll("-", "")}-${Math.floor(
          Math.random() * 9000 + 1000,
        )}`,
        nombre: data.nombre.trim(),
        telefono,
        email: data.email?.trim() ?? "",
        tipo: data.tipo ?? "no_factura",
        aliases: [],
        telefonoNorm,
      };
      setClients((prev) => [client, ...prev]);
      return client;
    }

    function updateClient(
      id: string,
      data: {
        nombre: string;
        telefono: string;
        email?: string;
        tipo?: "no_factura" | "factura";
        aliases?: string[];
      },
    ) {
      const telefono = data.telefono.trim();
      const telefonoNorm = phoneNorm(telefono);
      setClients((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                nombre: data.nombre.trim(),
                telefono,
                email: data.email?.trim() ?? "",
                tipo: data.tipo ?? c.tipo,
                aliases: data.aliases ?? c.aliases ?? [],
                telefonoNorm,
              }
            : c,
        ),
      );
    }

    function ensureNoFacturaClient(data: { telefono?: string; nombre?: string }) {
      const telefono = (data.telefono ?? "").trim();
      const telefonoNorm = phoneNorm(telefono);
      const nombre = (data.nombre ?? "").trim();

      if (telefonoNorm) {
        const existing = clients.find((c) => (c.telefonoNorm ?? phoneNorm(c.telefono)) === telefonoNorm);
        if (existing) {
          const desiredName = nombre || existing.nombre;
          if (desiredName !== existing.nombre) {
            const aliases = new Set([...(existing.aliases ?? [])]);
            aliases.add(desiredName);
            updateClient(existing.id, {
              nombre: existing.nombre,
              telefono: existing.telefono,
              email: existing.email ?? "",
              tipo: existing.tipo,
              aliases: Array.from(aliases),
            });
          }
          return existing;
        }

        const defaultName = nombre || nextMostradorFolio();
        return addClient({
          nombre: defaultName,
          telefono,
          email: "",
          tipo: "no_factura",
        });
      }

      const created = addClient({
        nombre: nombre || nextMostradorFolio(),
        telefono: "",
        email: "",
        tipo: "no_factura",
      });
      return created;
    }

    function deleteClients(ids: string[]) {
      const blacklist = new Set(["c1"]);
      const toDelete = new Set(ids.filter((id) => !blacklist.has(id)));
      if (toDelete.size === 0) return;
      setClients((prev) => prev.filter((c) => !toDelete.has(c.id)));
    }

    function addCotizacion(data: Omit<Cotizacion, "id">) {
      const createdAt = new Date().toISOString();
      const cot: Cotizacion = {
        id: `cot-${createdAt.replaceAll(":", "").replaceAll("-", "")}-${Math.floor(
          Math.random() * 9000 + 1000,
        )}`,
        ...data,
      };
      setCotizaciones((prev) => [cot, ...prev]);
      return cot;
    }

    function updateCotizacion(id: string, patch: Partial<Omit<Cotizacion, "id">>) {
      setCotizaciones((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    }

    function deleteCotizacion(id: string) {
      setCotizaciones((prev) => prev.filter((c) => c.id !== id));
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
      cotizaciones,
      addToCart,
      setQty,
      setUnitPrice,
      addClient,
      updateClient,
      ensureNoFacturaClient,
      deleteClients,
      addCotizacion,
      updateCotizacion,
      deleteCotizacion,
      clearCart,
      checkout,
    };
  }, [products, clients, cart, cartView, cotizaciones]);

  return <DemoStoreContext.Provider value={api}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore() {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) throw new Error("useDemoStore must be used within DemoStoreProvider");
  return ctx;
}
