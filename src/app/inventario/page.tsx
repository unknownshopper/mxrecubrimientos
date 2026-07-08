"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Button, Badge, Callout } from "@/components/ui";
import { useDemoStore } from "@/lib/demoStore";
import { formatMXN } from "@/lib/money";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export default function InventarioPage() {
  const { products, addProduct, updateProduct } = useDemoStore();
  const [q, setQ] = useState("");

  const [nuevoSku, setNuevoSku] = useState("");
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoPresentacion, setNuevoPresentacion] = useState("");
  const [nuevoUnidad, setNuevoUnidad] = useState("");
  const [nuevoCategoria, setNuevoCategoria] = useState("");
  const [nuevoMarca, setNuevoMarca] = useState("");
  const [nuevoPrecio, setNuevoPrecio] = useState<string>("");
  const [nuevoStock, setNuevoStock] = useState<string>("");
  const [nuevoMin, setNuevoMin] = useState<string>("");

  const filtered = useMemo(() => {
    const query = normalize(q);
    if (!query) return products;
    return products.filter((p) => {
      const haystack = normalize(`${p.sku} ${p.nombre} ${p.presentacion}`);
      return haystack.includes(query);
    });
  }, [q, products]);

  function crearProducto() {
    const precio = Number(nuevoPrecio);
    const stock = Number(nuevoStock);
    const stockMinimo = Number(nuevoMin);

    if (!nuevoSku.trim() || !nuevoNombre.trim()) return;
    if (!Number.isFinite(precio) || precio < 0) return;
    if (!Number.isFinite(stock) || stock < 0) return;
    if (!Number.isFinite(stockMinimo) || stockMinimo < 0) return;

    addProduct({
      sku: nuevoSku.trim(),
      nombre: nuevoNombre.trim(),
      presentacion: nuevoPresentacion.trim(),
      unidad: nuevoUnidad.trim(),
      categoria: nuevoCategoria.trim(),
      marca: nuevoMarca.trim(),
      precio,
      stock: Math.floor(stock),
      stockMinimo: Math.floor(stockMinimo),
    });

    setNuevoSku("");
    setNuevoNombre("");
    setNuevoPresentacion("");
    setNuevoUnidad("");
    setNuevoCategoria("");
    setNuevoMarca("");
    setNuevoPrecio("");
    setNuevoStock("");
    setNuevoMin("");
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Inventario">
          <div className="mb-4">
            <Callout title="Nota">
              El stock se descuenta automáticamente al generar una venta desde POS. Aquí solo se administra stock.
            </Callout>
          </div>

          <div className="space-y-2">
            <Label>Buscar producto</Label>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="SKU, nombre, presentación" />
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
              <div className="col-span-6">Producto</div>
              <div className="col-span-2 text-right">Precio</div>
              <div className="col-span-2 text-right">Stock</div>
              <div className="col-span-2 text-right">Mínimo</div>
            </div>

            {filtered.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">Sin productos.</div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((p) => (
                  <div key={p.id} className="grid grid-cols-12 items-center gap-2 px-3 py-2">
                    <div className="col-span-6 min-w-0">
                      <div className="truncate text-sm font-semibold text-zinc-900">{p.nombre}</div>
                      <div className="truncate text-xs text-zinc-500">
                        {p.sku} · {p.presentacion}
                      </div>
                      <div className="mt-1">
                        {p.stock > 0 ? (
                          <Badge tone={p.stock <= p.stockMinimo ? "warning" : "success"}>Stock: {p.stock}</Badge>
                        ) : (
                          <Badge tone="danger">Sin stock</Badge>
                        )}
                      </div>
                    </div>

                    <div className="col-span-2 text-right text-sm font-semibold text-zinc-900">
                      {formatMXN(p.precio)}
                    </div>

                    <div className="col-span-2">
                      <Input
                        inputMode="numeric"
                        value={String(p.stock)}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          updateProduct(p.id, { stock: Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0 });
                        }}
                        className="text-right"
                      />
                    </div>

                    <div className="col-span-2">
                      <Input
                        inputMode="numeric"
                        value={String(p.stockMinimo)}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          updateProduct(p.id, { stockMinimo: Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0 });
                        }}
                        className="text-right"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card
          title="Agregar producto"
          right={
            <Button variant="primary" onClick={crearProducto}>
              Agregar
            </Button>
          }
        >
          <div className="space-y-3">
            <div>
              <Label>SKU</Label>
              <Input value={nuevoSku} onChange={(e) => setNuevoSku(e.target.value)} placeholder="Ej. IMP-SIK-7A-19L" />
            </div>
            <div>
              <Label>Nombre</Label>
              <Input value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} placeholder="Ej. Impermeabilizante acrílico" />
            </div>
            <div>
              <Label>Presentación</Label>
              <Input value={nuevoPresentacion} onChange={(e) => setNuevoPresentacion(e.target.value)} placeholder="Ej. Cubeta 19 L" />
            </div>
            <div>
              <Label>Unidad</Label>
              <Input value={nuevoUnidad} onChange={(e) => setNuevoUnidad(e.target.value)} placeholder="Ej. cubeta" />
            </div>
            <div>
              <Label>Categoría</Label>
              <Input value={nuevoCategoria} onChange={(e) => setNuevoCategoria(e.target.value)} placeholder="Ej. Impermeabilizantes" />
            </div>
            <div>
              <Label>Marca</Label>
              <Input value={nuevoMarca} onChange={(e) => setNuevoMarca(e.target.value)} placeholder="Ej. Sika" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label>Precio</Label>
                <Input inputMode="decimal" value={nuevoPrecio} onChange={(e) => setNuevoPrecio(e.target.value)} className="text-right" />
              </div>
              <div>
                <Label>Stock</Label>
                <Input inputMode="numeric" value={nuevoStock} onChange={(e) => setNuevoStock(e.target.value)} className="text-right" />
              </div>
              <div>
                <Label>Mínimo</Label>
                <Input inputMode="numeric" value={nuevoMin} onChange={(e) => setNuevoMin(e.target.value)} className="text-right" />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
