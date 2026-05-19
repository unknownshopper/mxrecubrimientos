"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Button, Select, Badge, Callout } from "@/components/ui";
import { useDemoStore } from "@/lib/demoStore";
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

function buildCotizacionHtml(payload: {
  folio: string;
  fecha: string;
  clienteNombre: string;
  clienteTelefono: string;
  contacto: string;
  partidas: Array<{
    sku: string;
    nombre: string;
    presentacion: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  iva: number;
  total: number;
}) {
  const rows = payload.partidas
    .map((p) => {
      return `
        <tr>
          <td class="mono">${escapeHtml(p.sku)}</td>
          <td>
            <div class="name">${escapeHtml(p.nombre)}</div>
            <div class="muted">${escapeHtml(p.presentacion)}</div>
          </td>
          <td class="num">${p.qty}</td>
          <td class="num">${escapeHtml(formatMXN(p.unitPrice))}</td>
          <td class="num">${escapeHtml(formatMXN(p.lineTotal))}</td>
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
      <title>Cotización ${escapeHtml(payload.folio)} - MX Recubrimientos</title>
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
        .card .bd { padding: 14px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .field .k { font-size: 11px; color: var(--muted); }
        .field .v { font-size: 13px; font-weight: 600; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; }
        thead th { text-align: left; font-size: 11px; color: var(--muted); padding: 10px 12px; border-bottom: 1px solid var(--border); background: #fafafa; }
        tbody td { padding: 10px 12px; border-bottom: 1px solid #f1f1f4; vertical-align: top; font-size: 12.5px; }
        tbody tr:last-child td { border-bottom: none; }
        .num { text-align: right; white-space: nowrap; }
        .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; font-size: 12px; }
        .name { font-weight: 650; }
        .totals { display: grid; grid-template-columns: 1fr 240px; gap: 18px; align-items: start; }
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
          body { background: #fff; }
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
              <div class="muted">Cotización</div>
            </div>
          </div>
          <div class="meta">
            <div class="folio">Folio: ${escapeHtml(payload.folio)}</div>
            <div class="line">Fecha: ${escapeHtml(payload.fecha)}</div>
          </div>
        </div>

        <div class="card">
          <div class="hd">Datos del cliente</div>
          <div class="bd">
            <div class="grid">
              <div class="field">
                <div class="k">Cliente</div>
                <div class="v">${escapeHtml(payload.clienteNombre)}</div>
              </div>
              <div class="field">
                <div class="k">Teléfono</div>
                <div class="v">${escapeHtml(payload.clienteTelefono || "(sin teléfono)")}</div>
              </div>
              <div class="field">
                <div class="k">Contacto</div>
                <div class="v">${escapeHtml(payload.contacto || "(sin contacto)")}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="hd">Partidas</div>
          <div class="bd" style="padding:0">
            <table>
              <thead>
                <tr>
                  <th style="width: 120px">SKU</th>
                  <th>Descripción</th>
                  <th style="width: 90px" class="num">Cant.</th>
                  <th style="width: 140px" class="num">Precio</th>
                  <th style="width: 140px" class="num">Importe</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
            </table>
          </div>
        </div>

        <div class="totals" style="margin-top: 18px;">
          <div class="muted">
            Cotización generada con inventario vigente al día. Disponibilidad sujeta a cambios. En caso de faltantes, se puede solicitar pedido.
          </div>
          <div class="totbox">
            <div class="row"><span>Subtotal</span><span>${escapeHtml(formatMXN(payload.subtotal))}</span></div>
            <div class="row"><span>IVA (16%)</span><span>${escapeHtml(formatMXN(payload.iva))}</span></div>
            <div class="row"><span><strong>Total</strong></span><span><strong>${escapeHtml(formatMXN(payload.total))}</strong></span></div>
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

export default function CotizacionesPage() {
  const { cotizaciones, clients, updateCotizacion, deleteCotizacion } = useDemoStore();

  const [q, setQ] = useState("");
  const [activeId, setActiveId] = useState<string>("");

  const filtered = useMemo(() => {
    const query = normalize(q);
    if (!query) return cotizaciones;
    return cotizaciones.filter((c) => {
      const haystack = normalize(
        `${c.folio} ${c.fecha} ${c.clienteNombre} ${c.clienteTelefono} ${c.contacto}`,
      );
      return haystack.includes(query);
    });
  }, [q, cotizaciones]);

  const active = useMemo(() => {
    return cotizaciones.find((c) => c.id === activeId) ?? null;
  }, [cotizaciones, activeId]);

  function openPrint(cotId: string) {
    const cot = cotizaciones.find((c) => c.id === cotId);
    if (!cot) return;

    const html = buildCotizacionHtml({
      folio: cot.folio,
      fecha: cot.fecha,
      clienteNombre: cot.clienteNombre,
      clienteTelefono: cot.clienteTelefono,
      contacto: cot.contacto,
      partidas: cot.lines.map((l) => ({
        sku: l.sku,
        nombre: l.nombre,
        presentacion: l.presentacion,
        qty: l.qty,
        unitPrice: l.unitPrice,
        lineTotal: l.lineTotal,
      })),
      subtotal: cot.subtotal,
      iva: cot.iva,
      total: cot.total,
    });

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
  }

  function recalcAndSaveLines(lines: Array<{ qty: number; unitPrice: number }>) {
    if (!active) return;
    const newLines = active.lines.map((l, idx) => {
      const patch = lines[idx];
      const qty = Number.isFinite(patch?.qty) ? Math.max(0, Math.floor(patch.qty)) : l.qty;
      const unitPrice = Number.isFinite(patch?.unitPrice) ? Math.max(0, patch.unitPrice) : l.unitPrice;
      const lineTotal = roundMoney(qty * unitPrice);
      return { ...l, qty, unitPrice, lineTotal };
    });

    const subtotal = roundMoney(newLines.reduce((sum, l) => sum + l.lineTotal, 0));
    const iva = roundMoney(subtotal * 0.16);
    const total = roundMoney(subtotal + iva);

    updateCotizacion(active.id, { lines: newLines, subtotal, iva, total });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Cotizaciones">
          {cotizaciones.length === 0 ? (
            <div className="mb-4">
              <Callout title="¿Cómo se generan?">
                Ve a POS, agrega productos al carrito y presiona “Guardar cotización”. Aquí podrás ver,
                reimprimir, editar y eliminar cotizaciones.
              </Callout>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label>Buscar</Label>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Folio, cliente, teléfono o fecha"
            />
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
              <div className="col-span-4">Folio</div>
              <div className="col-span-5">Cliente</div>
              <div className="col-span-3 text-right">Total</div>
            </div>

            {filtered.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">Sin cotizaciones.</div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((c) => (
                  <button
                    key={c.id}
                    className={`grid w-full grid-cols-12 items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-zinc-50 ${
                      activeId === c.id ? "bg-zinc-50" : ""
                    }`}
                    onClick={() => setActiveId(c.id)}
                  >
                    <div className="col-span-4">
                      <div className="text-sm font-semibold text-zinc-900">{c.folio}</div>
                      <div className="text-xs text-zinc-500">{c.fecha}</div>
                    </div>
                    <div className="col-span-5">
                      <div className="text-sm font-semibold text-zinc-900">{c.clienteNombre}</div>
                      <div className="text-xs text-zinc-500">
                        {(c.clienteTelefono || "(sin teléfono)") + (c.contacto ? ` · Contacto: ${c.contacto}` : "")}
                      </div>
                    </div>
                    <div className="col-span-3 text-right text-sm font-semibold text-zinc-900">
                      {formatMXN(c.total)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card
          title="Detalle"
          right={
            active ? (
              <div className="flex items-center gap-2">
                <Button variant="secondary" onClick={() => openPrint(active.id)}>
                  Ver / Imprimir
                </Button>
                <Button variant="danger" onClick={() => deleteCotizacion(active.id)}>
                  Eliminar
                </Button>
              </div>
            ) : null
          }
        >
          {!active ? (
            <div className="text-sm text-zinc-500">Selecciona una cotización.</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <Label>Cliente</Label>
                  <Select
                    value={active.clientId}
                    onChange={(e) => {
                      const id = e.target.value;
                      const cl = clients.find((x) => x.id === id);
                      updateCotizacion(active.id, {
                        clientId: id,
                        clienteNombre: cl?.nombre ?? active.clienteNombre,
                        clienteTelefono: cl?.telefono ?? active.clienteTelefono,
                      });
                    }}
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                        {c.telefono ? ` · ${c.telefono}` : ""}
                      </option>
                    ))}
                  </Select>
                  <div className="mt-1">
                    <Badge tone="neutral">{active.folio}</Badge>
                  </div>
                </div>

                <div>
                  <Label># de contacto</Label>
                  <Input
                    value={active.contacto}
                    onChange={(e) => updateCotizacion(active.id, { contacto: e.target.value })}
                    placeholder="Ej. 9991234567"
                  />
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-zinc-200">
                <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
                  <div className="col-span-6">Producto</div>
                  <div className="col-span-2 text-right">Cant.</div>
                  <div className="col-span-2 text-right">Precio</div>
                  <div className="col-span-2 text-right">Importe</div>
                </div>
                <div className="divide-y divide-zinc-100">
                  {active.lines.map((l, idx) => (
                    <div key={`${active.id}-${idx}`} className="grid grid-cols-12 items-center gap-2 px-3 py-2">
                      <div className="col-span-6">
                        <div className="text-sm font-semibold text-zinc-900">{l.nombre}</div>
                        <div className="text-xs text-zinc-500">{l.presentacion}</div>
                      </div>
                      <div className="col-span-2">
                        <Input
                          inputMode="numeric"
                          value={String(l.qty)}
                          onChange={(e) => {
                            const qty = Number(e.target.value);
                            recalcAndSaveLines(
                              active.lines.map((x, i) =>
                                i === idx ? { qty, unitPrice: x.unitPrice } : { qty: x.qty, unitPrice: x.unitPrice },
                              ),
                            );
                          }}
                          className="text-right"
                        />
                      </div>
                      <div className="col-span-2">
                        <Input
                          inputMode="decimal"
                          value={String(l.unitPrice)}
                          onChange={(e) => {
                            const unitPrice = Number(e.target.value);
                            recalcAndSaveLines(
                              active.lines.map((x, i) =>
                                i === idx
                                  ? { qty: x.qty, unitPrice }
                                  : { qty: x.qty, unitPrice: x.unitPrice },
                              ),
                            );
                          }}
                          className="text-right"
                        />
                      </div>
                      <div className="col-span-2 text-right text-sm font-semibold text-zinc-900">
                        {formatMXN(l.lineTotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600">Subtotal</span>
                  <span className="font-semibold text-zinc-900">{formatMXN(active.subtotal)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-zinc-600">IVA</span>
                  <span className="font-semibold text-zinc-900">{formatMXN(active.iva)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-base">
                  <span className="font-semibold text-zinc-900">Total</span>
                  <span className="font-bold text-zinc-900">{formatMXN(active.total)}</span>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
