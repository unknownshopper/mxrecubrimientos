"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Button, Callout, Badge } from "@/components/ui";
import { useDemoStore, type Venta } from "@/lib/demoStore";
import { formatMXN } from "@/lib/money";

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

function buildFacturaSolicitudHtml(payload: {
  folioVenta: string;
  fechaVenta: string;
  clienteNombre: string;
  clienteTelefono: string;
  contacto: string;
  subtotal: number;
  iva: number;
  total: number;
  rfc: string;
  razonSocial: string;
  regimenFiscal: string;
  usoCfdi: string;
  cpFiscal: string;
  emailFacturacion: string;
  lines: Array<{ sku: string; nombre: string; presentacion: string; qty: number; unitPrice: number; lineTotal: number }>;
}) {
  const rows = payload.lines
    .map((l) => {
      return `
        <tr>
          <td class="mono">${escapeHtml(l.sku)}</td>
          <td>${escapeHtml(l.nombre)}<div class="muted">${escapeHtml(l.presentacion)}</div></td>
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
      <title>Solicitud de factura ${escapeHtml(payload.folioVenta)} - MX Recubrimientos</title>
      <style>
        :root { --border: #e4e4e7; --muted: #6b7280; --text: #111827; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial; color: var(--text); background: #fff; }
        .page { max-width: 900px; margin: 0 auto; padding: 28px; }
        .top { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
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
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="top">
          <div>
            <h1>MX Recubrimientos</h1>
            <div class="muted">Solicitud de facturación (demo)</div>
          </div>
          <div class="meta">
            <div class="folio">Venta: ${escapeHtml(payload.folioVenta)}</div>
            <div class="line">Fecha venta: ${escapeHtml(payload.fechaVenta)}</div>
          </div>
        </div>

        <div class="card">
          <div class="hd">Datos de facturación</div>
          <div class="bd">
            <div class="grid">
              <div class="field"><div class="k">RFC</div><div class="v">${escapeHtml(payload.rfc)}</div></div>
              <div class="field"><div class="k">Razón social</div><div class="v">${escapeHtml(payload.razonSocial)}</div></div>
              <div class="field"><div class="k">Régimen fiscal</div><div class="v">${escapeHtml(payload.regimenFiscal || "")}</div></div>
              <div class="field"><div class="k">Uso CFDI</div><div class="v">${escapeHtml(payload.usoCfdi || "")}</div></div>
              <div class="field"><div class="k">CP fiscal</div><div class="v">${escapeHtml(payload.cpFiscal || "")}</div></div>
              <div class="field"><div class="k">Email</div><div class="v">${escapeHtml(payload.emailFacturacion || "")}</div></div>
            </div>
            <div class="muted" style="margin-top:10px;">Cliente: ${escapeHtml(payload.clienteNombre)} ${payload.clienteTelefono ? `(${escapeHtml(payload.clienteTelefono)})` : ""} ${payload.contacto ? `· Contacto: ${escapeHtml(payload.contacto)}` : ""}</div>
          </div>
        </div>

        <div class="card">
          <div class="hd">Detalle de la venta</div>
          <div class="bd" style="padding:0">
            <table>
              <thead>
                <tr>
                  <th style="width:120px">SKU</th>
                  <th>Descripción</th>
                  <th style="width:90px" class="num">Cant.</th>
                  <th style="width:140px" class="num">Precio</th>
                  <th style="width:140px" class="num">Importe</th>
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
            Documento de solicitud (demo). La facturación fiscal real se genera en el portal / PAC.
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

export default function FacturacionPage() {
  const { ventas, addFactura, facturas } = useDemoStore();

  const [query, setQuery] = useState("");
  const [ventaId, setVentaId] = useState<string>("");
  const [mode, setMode] = useState<"folio" | "contacto">("folio");
  const [notFound, setNotFound] = useState(false);

  const [rfc, setRfc] = useState("");
  const [razonSocial, setRazonSocial] = useState("");
  const [regimenFiscal, setRegimenFiscal] = useState("");
  const [usoCfdi, setUsoCfdi] = useState("");
  const [cpFiscal, setCpFiscal] = useState("");
  const [emailFacturacion, setEmailFacturacion] = useState("");

  const activeVenta = useMemo(() => {
    return ventas.find((v) => v.id === ventaId) ?? null;
  }, [ventas, ventaId]);

  const alreadyFacturada = useMemo(() => {
    if (!activeVenta) return false;
    return facturas.some((f) => f.ventaId === activeVenta.id);
  }, [facturas, activeVenta]);

  function buscarVenta() {
    const q = normalize(query);
    if (!q) return;

    const match =
      mode === "folio"
        ? ventas.find((v) => normalize(v.folio) === q)
        : ventas.find((v) => normalize(v.contacto ?? "") === q);

    if (!match) {
      setVentaId("");
      setNotFound(true);
      return;
    }

    setNotFound(false);
    setVentaId(match.id);
  }

  function guardarSolicitud() {
    if (!activeVenta) return;
    const cleanRfc = rfc.trim().toUpperCase();
    const cleanRs = razonSocial.trim();
    if (!cleanRfc || !cleanRs) return;

    const created = addFactura({
      ventaId: activeVenta.id,
      folioVenta: activeVenta.folio,
      fechaVenta: activeVenta.fecha,
      clienteNombre: activeVenta.clienteNombre,
      clienteTelefono: activeVenta.clienteTelefono,
      contacto: activeVenta.contacto,
      subtotal: activeVenta.subtotal,
      iva: activeVenta.iva,
      total: activeVenta.total,
      rfc: cleanRfc,
      razonSocial: cleanRs,
      regimenFiscal: regimenFiscal.trim(),
      usoCfdi: usoCfdi.trim(),
      cpFiscal: cpFiscal.trim(),
      emailFacturacion: emailFacturacion.trim(),
    });

    const html = buildFacturaSolicitudHtml({
      folioVenta: created.folioVenta,
      fechaVenta: created.fechaVenta,
      clienteNombre: created.clienteNombre,
      clienteTelefono: created.clienteTelefono,
      contacto: created.contacto,
      subtotal: created.subtotal,
      iva: created.iva,
      total: created.total,
      rfc: created.rfc,
      razonSocial: created.razonSocial,
      regimenFiscal: created.regimenFiscal,
      usoCfdi: created.usoCfdi,
      cpFiscal: created.cpFiscal,
      emailFacturacion: created.emailFacturacion,
      lines: (activeVenta.lines ?? []).map((l) => ({
        sku: l.sku,
        nombre: l.nombre,
        presentacion: l.presentacion,
        qty: l.qty,
        unitPrice: l.unitPrice,
        lineTotal: l.lineTotal,
      })),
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

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Facturación (pública)">
          {ventas.length === 0 ? (
            <Callout title="Aún no hay ventas">
              Primero genera una venta desde POS. Luego podrás buscarla aquí por folio para solicitar la factura.
            </Callout>
          ) : null}

          <div className="mt-2 space-y-2">
            <Label>Buscar venta</Label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Label>Tipo de búsqueda</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Button variant={mode === "folio" ? "primary" : "secondary"} onClick={() => setMode("folio")}>
                    Folio
                  </Button>
                  <Button variant={mode === "contacto" ? "primary" : "secondary"} onClick={() => setMode("contacto")}>
                    Contacto
                  </Button>
                </div>
              </div>
              <div className="flex-1">
                <Label>{mode === "folio" ? "Folio" : "Contacto"}</Label>
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={mode === "folio" ? "Ej. VTA-20260708-1234" : "Ej. 9991234567"}
                />
              </div>
              <div>
                <Button variant="primary" onClick={buscarVenta}>
                  Buscar
                </Button>
              </div>
            </div>

            {notFound ? (
              <div className="mt-2">
                <Callout title="No se encontró la venta">
                  Revisa el {mode === "folio" ? "folio" : "contacto"} e intenta de nuevo.
                </Callout>
              </div>
            ) : null}
          </div>

          {activeVenta ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
              <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
                <div className="col-span-4">Folio</div>
                <div className="col-span-5">Cliente</div>
                <div className="col-span-3 text-right">Total</div>
              </div>
              <div className="grid grid-cols-12 items-center gap-2 px-3 py-3">
                <div className="col-span-4">
                  <div className="text-sm font-semibold text-zinc-900">{activeVenta.folio}</div>
                  <div className="text-xs text-zinc-500">{activeVenta.fecha}</div>
                </div>
                <div className="col-span-5">
                  <div className="text-sm font-semibold text-zinc-900">{activeVenta.clienteNombre || "(sin cliente)"}</div>
                  <div className="text-xs text-zinc-500">
                    {(activeVenta.clienteTelefono || "(sin teléfono)") +
                      (activeVenta.contacto ? ` · Contacto: ${activeVenta.contacto}` : "")}
                  </div>
                </div>
                <div className="col-span-3 text-right text-sm font-semibold text-zinc-900">{formatMXN(activeVenta.total)}</div>
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      <div className="space-y-4">
        <Card
          title="Datos de facturación"
          right={
            <Button variant="primary" onClick={guardarSolicitud} disabled={!activeVenta || alreadyFacturada}>
              Generar solicitud
            </Button>
          }
        >
          {!activeVenta ? (
            <div className="text-sm text-zinc-500">Selecciona una venta.</div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge tone="neutral">Venta: {activeVenta.folio}</Badge>
                {alreadyFacturada ? <Badge tone="warning">Ya facturada (demo)</Badge> : null}
              </div>

              <div className="grid grid-cols-1 gap-2">
                <div>
                  <Label>RFC *</Label>
                  <Input value={rfc} onChange={(e) => setRfc(e.target.value)} placeholder="XAXX010101000" />
                </div>
                <div>
                  <Label>Razón social *</Label>
                  <Input value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} placeholder="Nombre o empresa" />
                </div>
                <div>
                  <Label>Régimen fiscal</Label>
                  <Input value={regimenFiscal} onChange={(e) => setRegimenFiscal(e.target.value)} placeholder="601 - General de Ley Personas Morales" />
                </div>
                <div>
                  <Label>Uso CFDI</Label>
                  <Input value={usoCfdi} onChange={(e) => setUsoCfdi(e.target.value)} placeholder="G03 - Gastos en general" />
                </div>
                <div>
                  <Label>CP fiscal</Label>
                  <Input value={cpFiscal} onChange={(e) => setCpFiscal(e.target.value)} placeholder="86000" />
                </div>
                <div>
                  <Label>Email de facturación</Label>
                  <Input value={emailFacturacion} onChange={(e) => setEmailFacturacion(e.target.value)} placeholder="facturacion@correo.com" />
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600">Subtotal</span>
                  <span className="font-semibold text-zinc-900">{formatMXN(activeVenta.subtotal)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-zinc-600">IVA</span>
                  <span className="font-semibold text-zinc-900">{formatMXN(activeVenta.iva)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-base">
                  <span className="font-semibold text-zinc-900">Total</span>
                  <span className="font-bold text-zinc-900">{formatMXN(activeVenta.total)}</span>
                </div>
              </div>

              {alreadyFacturada ? (
                <div className="text-xs text-zinc-500">
                  En esta demo se evita duplicar la solicitud por la misma venta.
                </div>
              ) : null}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
