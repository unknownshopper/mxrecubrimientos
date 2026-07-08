"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Card, Button, Badge, Input, Label } from "@/components/ui";
import { useDemoStore } from "@/lib/demoStore";

export default function Home() {
  const { products } = useDemoStore();
  const [q, setQ] = useState("");
  const [selectedMarca, setSelectedMarca] = useState<string>("");
  const [selectedCategoria, setSelectedCategoria] = useState<string>("");

  const marcas = useMemo(() => {
    const set = new Set(products.map((p) => p.marca).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const categorias = useMemo(() => {
    const set = new Set(products.map((p) => p.categoria).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filtered = useMemo(() => {
    const query = q
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");

    return products.filter((p) => {
      if (selectedMarca && p.marca !== selectedMarca) return false;
      if (selectedCategoria && p.categoria !== selectedCategoria) return false;
      if (!query) return true;
      const haystack = `${p.sku} ${p.nombre} ${p.presentacion} ${p.marca} ${p.categoria}`
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "");
      return haystack.includes(query);
    });
  }, [products, q, selectedMarca, selectedCategoria]);

  return (
    <div className="space-y-4">
      <Card title="Recubrimientos, pinturas y soluciones para obra">
        <div className="space-y-4">
          <div className="text-sm text-zinc-700">
            En MX Recubrimientos encuentras materiales para construcción y acabados: impermeabilizantes,
            pinturas, adhesivos y recubrimientos especializados. Atención rápida, productos confiables y
            asesoría para tu proyecto.
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">Impermeabilizantes</Badge>
            <Badge tone="neutral">Pinturas</Badge>
            <Badge tone="neutral">Adhesivos</Badge>
            <Badge tone="neutral">Microcemento</Badge>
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

          <div className="flex justify-end">
            <Link href="/landing-2">
              <Button variant="secondary" className="h-9 px-3 text-xs" title="Vista demo interna">
                Ver Landing 2
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Catálogo">
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Buscar producto</Label>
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
              <div key={p.id} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                {p.imagenUrl ? (
                  <div className="mb-3 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                    <img src={p.imagenUrl} alt={p.nombre} className="h-40 w-full object-cover" />
                  </div>
                ) : (
                  <div className="mb-3 h-40 rounded-lg border border-dashed border-zinc-200 bg-zinc-50" />
                )}
                <div className="text-sm font-semibold text-zinc-900">{p.nombre}</div>
                <div className="mt-0.5 text-xs text-zinc-500">
                  {p.sku} · {p.presentacion}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone="neutral">{p.categoria}</Badge>
                  <Badge tone="neutral">{p.marca}</Badge>
                </div>
                {p.descripcion ? (
                  <div className="mt-2 text-sm text-zinc-700">{p.descripcion}</div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
