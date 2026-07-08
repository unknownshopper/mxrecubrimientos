"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Button, Card, Input, Label } from "@/components/ui";
import type { DemoProduct } from "@/lib/demoData";
import { catalogProducts } from "@/lib/catalogProducts";
import { formatMXN } from "@/lib/money";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export default function Landing2Page() {
  const [q, setQ] = useState("");
  const [selectedMarca, setSelectedMarca] = useState<string>("");
  const [selectedCategoria, setSelectedCategoria] = useState<string>("");

  const marcas = useMemo(() => {
    const set = new Set(catalogProducts.map((p) => p.marca).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, []);

  const categorias = useMemo(() => {
    const set = new Set(catalogProducts.map((p) => p.categoria).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, []);

  const filtered = useMemo((): DemoProduct[] => {
    const query = normalize(q);
    return catalogProducts.filter((p) => {
      if (selectedMarca && p.marca !== selectedMarca) return false;
      if (selectedCategoria && p.categoria !== selectedCategoria) return false;
      if (!query) return true;
      const haystack = normalize(
        `${p.sku} ${p.nombre} ${p.presentacion} ${p.marca} ${p.categoria} ${p.descripcion ?? ""}`,
      );
      return haystack.includes(query);
    });
  }, [q, selectedMarca, selectedCategoria]);

  return (
    <div className="space-y-4">
      <Card title="Landing 2 · Catálogo (nuevo)">
        <div className="space-y-4">
          <div className="text-sm text-zinc-700">
            Esta vista es para construir el catálogo con marcas/categorías reales (ALVAMEX, COP, IMPAC,
            PEGADURO, etc.) sin perder el avance del demo actual.
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Link href="/facturacion">
              <Button className="w-full" variant="primary">
                Facturar una compra
              </Button>
            </Link>
            <Link href="/pos">
              <Button className="w-full" variant="secondary">
                Login (MX Recubrimientos)
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Filtros">
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Buscar</Label>
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="SKU, nombre, marca, categoría" />
            </div>

            <div>
              <div className="text-xs font-semibold text-zinc-700">Categorías</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategoria("")}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    selectedCategoria === ""
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50"
                  }`}
                >
                  Todas
                </button>
                {categorias.map((cat) => {
                  const active = cat === selectedCategoria;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategoria(cat)}
                      className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                        active
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-zinc-700">Marcas</div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMarca("")}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    selectedMarca === ""
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50"
                  }`}
                >
                  Todas
                </button>
                {marcas.map((m) => {
                  const active = m === selectedMarca;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMarca(m)}
                      className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                        active
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50"
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1 text-xs text-zinc-500">Mostrando {filtered.length} productos.</div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((p) => (
              <Link
                key={p.id}
                href={`/landing-2/${p.id}`}
                className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-colors hover:bg-zinc-50"
              >
                {p.imagenUrl ? (
                  <div className="mb-3 flex h-44 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white p-2">
                    <img src={p.imagenUrl} alt={p.nombre} className="h-full w-full object-contain" />
                  </div>
                ) : (
                  <div className="mb-3 h-44 rounded-lg border border-dashed border-zinc-200 bg-zinc-50" />
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-900">{p.nombre}</div>
                    <div className="mt-0.5 truncate text-xs text-zinc-500">
                      {p.sku}
                      {p.presentacion ? ` · ${p.presentacion}` : ""}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-sm font-semibold text-zinc-900">{formatMXN(p.precio)}</div>
                    <div className="mt-1">
                      {p.stock > 0 ? (
                        <Badge tone={p.stock <= p.stockMinimo ? "warning" : "success"}>
                          Stock: {p.stock}
                        </Badge>
                      ) : (
                        <Badge tone="danger">Sin stock</Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone="neutral">{p.categoria}</Badge>
                  <Badge tone="neutral">{p.marca}</Badge>
                </div>

                {p.descripcion ? <div className="mt-2 text-sm text-zinc-700">{p.descripcion}</div> : null}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
