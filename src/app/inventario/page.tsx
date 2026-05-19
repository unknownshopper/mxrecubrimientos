"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Button, Badge } from "@/components/ui";
import { IVA_RATE } from "@/lib/demoData";
import { useDemoStore, type CartLineView } from "@/lib/demoStore";
import { formatMXN, roundMoney } from "@/lib/money";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildTicketHtml(payload: {
  folio: string;
  fecha: string;
  lines: CartLineView[];
  subtotal: number;
  iva: number;
  total: number;
}) {
  const rows = payload.lines
    .map((l) => {
      return `
        <tr>
          <td>${escapeHtml(l.product.nombre)}<div class="muted">${escapeHtml(l.product.presentacion)}</div></td>
          <td class="num">${l.qty}</td>
          <td class="num">${escapeHtml(formatMXN(l.unitPrice))}</td>
          <td class="num">${escapeHtml(formatMXN(l.lineTotal))}</td>
        </tr>
      `.trim();
    })
    .join("\n");

  return `
  <!doctype html>
  <html lang="es">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Ticket ${escapeHtml(payload.folio)} - MX Recubrimientos</title>
      <style>
        :root { --border: #e4e4e7; --muted: #6b7280; --text: #111827; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; color: var(--text); background: #fff; }
        .page { max-width: 900px; margin: 0 auto; padding: 28px; }
        .top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
        .brand { display: flex; align-items: center; gap: 12px; }
        .logo { width: 54px; height: 54px; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; display: grid; place-items: center; }
        .logo img { width: 100%; height: 100%; object-fit: contain; }
        h1 { margin: 0; font-size: 18px; letter-spacing: 0.2px; }
        .muted { color: var(--muted); font-size: 12px; }
        .meta { text-align: right; }
        .meta .folio { font-weight: 700; font-size: 14px; }
        .meta .line { font-size: 12px; color: var(--muted); margin-top: 4px; }
        .card { margin-top: 18px; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
        .card .hd { padding: 12px 14px; background: #fafafa; border-bottom: 1px solid var(--border); font-weight: 700; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; }
        thead th { text-align: left; font-size: 11px; color: var(--muted); padding: 10px 12px; border-bottom: 1px solid var(--border); background: #fafafa; }
        tbody td { padding: 10px 12px; border-bottom: 1px solid #f1f1f4; vertical-align: top; font-size: 12.5px; }
        tbody tr:last-child td { border-bottom: none; }
        .num { text-align: right; white-space: nowrap; }
        .totals { display: grid; grid-template-columns: 1fr 240px; gap: 18px; align-items: start; padding: 14px; }
        .totbox { border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
        .totbox .row { display: flex; justify-content: space-between; gap: 12px; padding: 10px 12px; border-bottom: 1px solid #f1f1f4; font-size: 12.5px; }
        .totbox .row:last-child { border-bottom: none; }
        .totbox .row strong { font-size: 14px; }
        .actions { margin-top: 16px; display: flex; gap: 10px; justify-content: flex-end; }
        .btn { border: 1px solid var(--border); background: #fff; border-radius: 10px; padding: 10px 12px; font-weight: 700; font-size: 12px; cursor: pointer; }
        .btn.primary { background: #111827; color: #fff; border-color: #111827; }
        @media print {
          .actions { display: none; }
          .page { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="top">
          <div class="brand">
            <div class="logo"><img src="/logo.png" alt="MX Recubrimientos" /></div>
            <div>
              <h1>MX Recubrimientos</h1>
              <div class="muted">Ticket (no fiscal)</div>
            </div>
          </div>
          <div class="meta">
            <div class="folio">Folio: ${escapeHtml(payload.folio)}</div>
            <div class="line">Fecha: ${escapeHtml(payload.fecha)}</div>
          </div>
        </div>

        <div class="card">
          <div class="hd">Detalle</div>
          <div style="padding:0">
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th class="num" style="width:90px">Cant.</th>
                  <th class="num" style="width:140px">Precio</th>
                  <th class="num" style="width:140px">Importe</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
            </table>
          </div>
          <div class="totals">
            <div class="muted">IVA 16% agregado al final del subtotal.</div>
            <div class="totbox">
              <div class="row"><span>Subtotal</span><span>${escapeHtml(formatMXN(payload.subtotal))}</span></div>
              <div class="row"><span>IVA (16%)</span><span>${escapeHtml(formatMXN(payload.iva))}</span></div>
              <div class="row"><span><strong>Total</strong></span><span><strong>${escapeHtml(formatMXN(payload.total))}</strong></span></div>
            </div>
          </div>
        </div>

        <div class="actions">
          <button class="btn" onclick="window.close()">Cerrar</button>
          <button class="btn primary" onclick="window.print()">Imprimir / Guardar PDF</button>
        </div>
      </div>
    </body>
  </html>
  `.trim();
}

function buildSalidaHtml(payload: {
  folio: string;
  fecha: string;
  lines: CartLineView[];
}) {
  const rows = payload.lines
    .map((l) => {
      return `
        <tr>
          <td>${escapeHtml(l.product.sku)}</td>
          <td>${escapeHtml(l.product.nombre)}<div class="muted">${escapeHtml(l.product.presentacion)}</div></td>
          <td class="num">${l.qty}</td>
        </tr>
      `.trim();
    })
    .join("\n");

  return `
  <!doctype html>
  <html lang="es">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Orden de salida ${escapeHtml(payload.folio)} - MX Recubrimientos</title>
      <style>
        :root { --border: #e4e4e7; --muted: #6b7280; --text: #111827; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; color: var(--text); background: #fff; }
        .page { max-width: 900px; margin: 0 auto; padding: 28px; }
        .top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
        .brand { display: flex; align-items: center; gap: 12px; }
        .logo { width: 54px; height: 54px; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; display: grid; place-items: center; }
        .logo img { width: 100%; height: 100%; object-fit: contain; }
        h1 { margin: 0; font-size: 18px; letter-spacing: 0.2px; }
        .muted { color: var(--muted); font-size: 12px; }
        .meta { text-align: right; }
        .meta .folio { font-weight: 700; font-size: 14px; }
        .meta .line { font-size: 12px; color: var(--muted); margin-top: 4px; }
        .card { margin-top: 18px; border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
        .card .hd { padding: 12px 14px; background: #fafafa; border-bottom: 1px solid var(--border); font-weight: 700; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; }
        thead th { text-align: left; font-size: 11px; color: var(--muted); padding: 10px 12px; border-bottom: 1px solid var(--border); background: #fafafa; }
        tbody td { padding: 10px 12px; border-bottom: 1px solid #f1f1f4; vertical-align: top; font-size: 12.5px; }
        tbody tr:last-child td { border-bottom: none; }
        .num { text-align: right; white-space: nowrap; }
        .actions { margin-top: 16px; display: flex; gap: 10px; justify-content: flex-end; }
        .btn { border: 1px solid var(--border); background: #fff; border-radius: 10px; padding: 10px 12px; font-weight: 700; font-size: 12px; cursor: pointer; }
        .btn.primary { background: #111827; color: #fff; border-color: #111827; }
        @media print {
          .actions { display: none; }
          .page { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="top">
          <div class="brand">
            <div class="logo"><img src="/logo.png" alt="MX Recubrimientos" /></div>
            <div>
              <h1>MX Recubrimientos</h1>
              <div class="muted">Orden de salida de almacén</div>
            </div>
          </div>
          <div class="meta">
            <div class="folio">Folio: ${escapeHtml(payload.folio)}</div>
            <div class="line">Fecha: ${escapeHtml(payload.fecha)}</div>
          </div>
        </div>

        <div class="card">
          <div class="hd">Productos a surtir</div>
          <div style="padding:0">
            <table>
              <thead>
                <tr>
                  <th style="width: 140px">SKU</th>
                  <th>Descripción</th>
                  <th class="num" style="width: 90px">Cant.</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
            </table>
          </div>
        </div>

        <div class="actions">
          <button class="btn" onclick="window.close()">Cerrar</button>
          <button class="btn primary" onclick="window.print()">Imprimir / Guardar PDF</button>
        </div>
      </div>
    </body>
  </html>
  `.trim();
}

export default function InventarioPage() {
  const { products, cartView, addToCart, setQty, setUnitPrice, clearCart, checkout } = useDemoStore();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = normalize(q);
    if (!query) return products;
    return products.filter((p) => {
      const haystack = normalize(`${p.sku} ${p.nombre} ${p.presentacion}`);
      return haystack.includes(query);
    });
  }, [q, products]);

  const subtotal = useMemo(() => {
    return roundMoney(cartView.reduce((sum, l) => sum + l.qty * l.unitPrice, 0));
  }, [cartView]);
  const iva = useMemo(() => roundMoney(subtotal * IVA_RATE), [subtotal]);
  const total = useMemo(() => roundMoney(subtotal + iva), [subtotal, iva]);

  function pagar() {
    if (cartView.length === 0) return;

    const { folio, createdAt, lines } = checkout();
    const fecha = new Date(createdAt).toLocaleString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const ticketHtml = buildTicketHtml({ folio, fecha, lines, subtotal, iva, total });
    const salidaHtml = buildSalidaHtml({ folio: `SAL-${folio}`, fecha, lines });

    const openDoc = (html: string) => {
      try {
        const win = window.open("about:blank", "_blank");
        if (!win) return;
        win.document.open();
        win.document.write(html);
        win.document.close();
      } catch {
        const url = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
        window.open(url, "_blank");
      }
    };

    openDoc(ticketHtml);
    openDoc(salidaHtml);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Inventario">
          <div className="space-y-2">
            <Label>Buscar producto</Label>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="SKU, nombre, presentación" />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p.id)}
                className="rounded-xl border border-zinc-200 bg-white p-3 text-left transition-colors hover:bg-zinc-50"
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-zinc-900">{p.nombre}</div>
                    <div className="text-xs text-zinc-500">
                      {p.sku} · {p.presentacion}
                    </div>
                  </div>
                  <div className="text-right">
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
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card
          title="Carrito"
          right={
            <Button variant="secondary" disabled={cartView.length === 0} onClick={clearCart}>
              Limpiar
            </Button>
          }
        >
          {cartView.length === 0 ? (
            <div className="text-sm text-zinc-500">Agrega productos desde inventario.</div>
          ) : (
            <div className="space-y-2">
              {cartView.map((l) => (
                <div key={l.product.id} className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-zinc-900">{l.product.nombre}</div>
                      <div className="text-xs text-zinc-500">{l.product.presentacion}</div>
                    </div>
                    <div className="text-sm font-semibold text-zinc-900">{formatMXN(l.lineTotal)}</div>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <Label>Cantidad</Label>
                      <Input
                        inputMode="numeric"
                        value={String(l.qty)}
                        onChange={(e) => setQty(l.product.id, Number(e.target.value))}
                        className="text-right"
                      />
                    </div>
                    <div>
                      <Label>Precio</Label>
                      <Input
                        inputMode="decimal"
                        value={String(l.unitPrice)}
                        onChange={(e) => setUnitPrice(l.product.id, Number(e.target.value))}
                        className="text-right"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Totales">
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <div className="text-zinc-600">Subtotal</div>
              <div className="font-semibold text-zinc-900">{formatMXN(subtotal)}</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-zinc-600">IVA (16%)</div>
              <div className="font-semibold text-zinc-900">{formatMXN(iva)}</div>
            </div>
            <div className="h-px bg-zinc-200" />
            <div className="flex items-center justify-between">
              <div className="text-zinc-900">Total</div>
              <div className="text-lg font-semibold text-zinc-900">{formatMXN(total)}</div>
            </div>

            <div className="pt-2">
              <Button className="w-full" variant="primary" disabled={cartView.length === 0} onClick={pagar}>
                Pagar y generar ticket
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
