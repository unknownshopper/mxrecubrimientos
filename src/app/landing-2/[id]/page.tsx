"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useParams } from "next/navigation";
import { Badge, Button, Card } from "@/components/ui";
import { catalogProducts } from "@/lib/catalogProducts";
import { formatMXN } from "@/lib/money";

function parseSections(text: string) {
  const lines = String(text)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const ignore = new Set(["ficha técnica", "de la marca:", "de la marca"]);
  const headingRe = /^(uso recomendado|restricciones|mezclado|diluci[oó]n|m[eé]todo de aplicaci[oó]n|equipo de aplicaci[oó]n|rendimiento|presentaci[oó]n|colores|descripci[oó]n|usos y aplicaciones|preparaci[oó]n de la superficie|preparaci[oó]n del producto|recomendaciones|ventajas y caracter[ií]sticas|precauciones|almacenamiento|asesor[ií]a t[eé]cnica|datos t[eé]cnicos|secado|garant[ií]a)[:]?$/i;

  const sections: { title: string; lines: string[] }[] = [];
  let current: { title: string; lines: string[] } | null = { title: "Resumen", lines: [] };

  for (const l of lines) {
    const low = l.toLowerCase();
    if (ignore.has(low)) continue;
    if (headingRe.test(l)) {
      if (current && current.lines.length > 0) sections.push(current);
      current = { title: l.replace(/:$/, ""), lines: [] };
      continue;
    }
    if (!current) current = { title: "Resumen", lines: [] };
    current.lines.push(l);
  }

  if (current && current.lines.length > 0) sections.push(current);
  return sections;
}

function renderSectionContent(lines: string[]) {
  const bullets = lines.filter((l) => /^[-•]/.test(l));
  if (bullets.length >= 2) {
    return (
      <ul className="list-disc space-y-1 pl-5">
        {bullets.map((b) => (
          <li key={b}>{b.replace(/^[-•]\s*/, "")}</li>
        ))}
      </ul>
    );
  }

  return <div className="whitespace-pre-line">{lines.join("\n")}</div>;
}

export default function Landing2ProductPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  const product = useMemo(() => catalogProducts.find((p) => p.id === id), [id]);
  const sections = useMemo(() => parseSections(product?.descripcion ?? ""), [product?.descripcion]);

  if (!product) {
    return (
      <Card title="Producto no encontrado">
        <div className="space-y-3">
          <div className="text-sm text-zinc-700">No existe un producto con id: {id}</div>
          <Link href="/landing-2">
            <Button variant="secondary">Volver al catálogo</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-zinc-900">Ficha de producto</div>
        <Link href="/landing-2">
          <Button variant="secondary">Volver</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card title={product.nombre}>
            <div className="space-y-3">
              {product.imagenUrl ? (
                <div className="flex h-80 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-white p-3">
                  <img src={product.imagenUrl} alt={product.nombre} className="h-full w-full object-contain" />
                </div>
              ) : (
                <div className="h-80 rounded-xl border border-dashed border-zinc-200 bg-zinc-50" />
              )}

              {sections.length === 0 ? (
                <div className="text-sm text-zinc-700">(Sin descripción aún)</div>
              ) : (
                <div className="space-y-3 text-sm text-zinc-700">
                  {sections.map((s) => (
                    <div key={s.title} className="rounded-xl border border-zinc-200 bg-white p-3">
                      <div className="text-xs font-semibold text-zinc-700">{s.title}</div>
                      <div className="mt-1 text-sm text-zinc-700">{renderSectionContent(s.lines)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Detalle">
            <div className="space-y-2 text-sm text-zinc-700">
              <div>
                <div className="text-xs font-semibold text-zinc-700">SKU</div>
                <div className="text-sm font-semibold text-zinc-900">{product.sku}</div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge tone="neutral">{product.categoria}</Badge>
                <Badge tone="neutral">{product.marca}</Badge>
              </div>

              {product.presentacion ? (
                <div>
                  <div className="text-xs font-semibold text-zinc-700">Presentación</div>
                  <div className="text-sm font-semibold text-zinc-900">{product.presentacion}</div>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="rounded-xl border border-zinc-200 bg-white p-3">
                  <div className="text-xs font-semibold text-zinc-700">Precio</div>
                  <div className="text-sm font-semibold text-zinc-900">{formatMXN(product.precio)}</div>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-3">
                  <div className="text-xs font-semibold text-zinc-700">Stock</div>
                  <div className="text-sm font-semibold text-zinc-900">{product.stock}</div>
                  <div className="mt-1">
                    {product.stock > 0 ? (
                      <Badge tone={product.stock <= product.stockMinimo ? "warning" : "success"}>
                        {product.stock <= product.stockMinimo ? "Bajo" : "OK"}
                      </Badge>
                    ) : (
                      <Badge tone="danger">Sin stock</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Acciones">
            <div className="grid grid-cols-1 gap-2">
              {product.fichaTecnicaUrl ? (
                <a href={product.fichaTecnicaUrl} target="_blank" rel="noreferrer">
                  <Button variant="secondary" className="w-full">
                    Ficha técnica
                  </Button>
                </a>
              ) : null}
              <Link href="/facturacion">
                <Button variant="primary" className="w-full">
                  Facturación
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" className="w-full">
                  Login
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
