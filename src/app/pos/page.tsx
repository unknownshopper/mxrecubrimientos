"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, Input, Label, Select, Button, Badge, Callout } from "@/components/ui";
import { IVA_RATE, type DemoClient } from "@/lib/demoData";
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

function buildVentaHtml(payload: {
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
      <title>Venta ${escapeHtml(payload.folio)} - MX Recubrimientos</title>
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
              <div class="muted">Venta (ticket no fiscal)</div>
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
            Ticket / remisión no fiscal. Precios en MXN.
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

export default function PosPage() {
  const {
    products,
    clients,
    cartView,
    addToCart,
    setQty,
    clearCart,
    checkout,
    ensureNoFacturaClient,
    addCotizacion,
    addVenta,
  } = useDemoStore();

  const [clientId, setClientId] = useState<DemoClient["id"]>("");
  const [clientQuery, setClientQuery] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [selectedCategoria, setSelectedCategoria] = useState<string>("");
  const [selectedMarca, setSelectedMarca] = useState<string>("");
  const [contacto, setContacto] = useState<string>("");
  const [notice, setNotice] = useState<string>("");
  const [lastActivityMs, setLastActivityMs] = useState<number>(() => Date.now());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const lastClientId = window.localStorage.getItem("mxr_last_client_id");
    const lastContacto = window.localStorage.getItem("mxr_last_contacto");
    setTimeout(() => {
      if (lastClientId) setClientId(lastClientId);
      if (lastContacto) setContacto(lastContacto);
    }, 0);
  }, []);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  function markActivity() {
    setLastActivityMs(Date.now());
  }

  useEffect(() => {
    if (clientId) return;
    if (!clients || clients.length === 0) return;
    setTimeout(() => {
      setClientId((prev) => prev || clients[0]!.id);
    }, 0);
  }, [clients, clientId]);

  const filteredClients = useMemo(() => {
    const q = normalize(clientQuery);
    if (!q) return clients;
    return clients.filter((c) => {
      const haystack = normalize(`${c.nombre} ${c.telefono}`);
      return haystack.includes(q);
    });
  }, [clientQuery, clients]);

  const filteredProducts = useMemo(() => {
    const q = normalize(productQuery);
    if (!q) return products;
    return products.filter((p) => {
      const haystack = normalize(`${p.sku} ${p.nombre} ${p.presentacion}`);
      return haystack.includes(q);
    });
  }, [productQuery, products]);

  const categorias = useMemo(() => {
    const set = new Set(products.map((p) => p.categoria).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const marcas = useMemo(() => {
    if (!selectedCategoria) return [];
    const set = new Set(
      products
        .filter((p) => p.categoria === selectedCategoria)
        .map((p) => p.marca)
        .filter(Boolean),
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products, selectedCategoria]);

  const productosCategoriaMarca = useMemo(() => {
    if (!selectedCategoria || !selectedMarca) return [];
    return products.filter(
      (p) => p.categoria === selectedCategoria && p.marca === selectedMarca,
    );
  }, [products, selectedCategoria, selectedMarca]);

  const selectedClient = useMemo(
    () => clients.find((c) => c.id === clientId) ?? clients[0],
    [clientId, clients],
  );

  const subtotal = useMemo(() => {
    return roundMoney(
      cartView.reduce((sum, line) => sum + line.qty * line.unitPrice, 0),
    );
  }, [cartView]);

  const showTutorialStep1 = useMemo(() => {
    return cartView.length === 0 && !notice;
  }, [cartView.length, notice]);

  const isIdle = useMemo(() => {
    return nowMs - lastActivityMs > 7000;
  }, [nowMs, lastActivityMs]);

  const showIdleHelp = useMemo(() => {
    return cartView.length > 0 && !notice && isIdle;
  }, [cartView.length, notice, isIdle]);

  const showStepContacto = useMemo(() => {
    return showIdleHelp && !contacto.trim();
  }, [showIdleHelp, contacto]);

  const showStepNombre = useMemo(() => {
    return showIdleHelp && Boolean(contacto.trim());
  }, [showIdleHelp, contacto]);

  const iva = useMemo(() => roundMoney(subtotal * IVA_RATE), [subtotal]);
  const total = useMemo(() => roundMoney(subtotal + iva), [subtotal, iva]);

  function clearPosInputs() {
    setClientQuery("");
    setProductQuery("");
    setSelectedCategoria("");
    setSelectedMarca("");
  }

  function clearPosCapture() {
    clearPosInputs();
    setContacto("");
    setNotice("");
    if (clients && clients.length > 0) {
      const pub = clients.find((c) => c.id === "c1");
      setClientId(pub?.id ?? clients[0]!.id);
    }
    window.localStorage.removeItem("mxr_last_client_id");
    window.localStorage.removeItem("mxr_last_contacto");
    markActivity();
  }

  function resolveClientForOperacion() {
    if (!selectedClient) return null;
    if (selectedClient.id === "c1") {
      const resolved = ensureNoFacturaClient({ telefono: contacto });
      setClientId(resolved.id);
      return resolved;
    }
    return selectedClient;
  }

  function guardarCotizacion() {
    markActivity();
    const client = resolveClientForOperacion();
    if (!client) return;

    const folio = `COT-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${Math.floor(
      Math.random() * 9000 + 1000,
    )}`;
    const fecha = new Date().toLocaleString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const partidas = cartView.map((l) => ({
      sku: l.product.sku,
      nombre: l.product.nombre,
      presentacion: l.product.presentacion,
      qty: l.qty,
      unitPrice: l.unitPrice,
      lineTotal: l.lineTotal,
    }));

    const html = buildCotizacionHtml({
      folio,
      fecha,
      clienteNombre: client.nombre ?? "",
      clienteTelefono: client.telefono ?? "",
      contacto,
      partidas,
      subtotal,
      iva,
      total,
    });

    addCotizacion({
      folio,
      createdAt: new Date().toISOString(),
      fecha,
      clientId: client.id,
      clienteNombre: client.nombre ?? "",
      clienteTelefono: client.telefono ?? "",
      contacto,
      subtotal,
      iva,
      total,
      lines: partidas.map((p) => ({
        productId: "",
        sku: p.sku,
        nombre: p.nombre,
        presentacion: p.presentacion,
        qty: p.qty,
        unitPrice: p.unitPrice,
        lineTotal: p.lineTotal,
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

    window.localStorage.setItem("mxr_last_client_id", client.id);
    window.localStorage.setItem("mxr_last_contacto", contacto);

    clearCart();
    clearPosInputs();
    setNotice(
      "Cotización guardada. La puedes consultar en la sección Cotizaciones. Si capturaste un contacto, el cliente se administra en la sección Clientes.",
    );
  }

  function generarVenta() {
    markActivity();
    const client = resolveClientForOperacion();
    if (!client) return;

    const result = checkout();
    const fecha = new Date(result.createdAt).toLocaleString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const partidas = result.lines.map((l) => ({
      sku: l.product.sku,
      nombre: l.product.nombre,
      presentacion: l.product.presentacion,
      qty: l.qty,
      unitPrice: l.unitPrice,
      lineTotal: l.lineTotal,
    }));

    const sub = roundMoney(result.lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0));
    const iv = roundMoney(sub * IVA_RATE);
    const tot = roundMoney(sub + iv);

    const html = buildVentaHtml({
      folio: result.folio,
      fecha,
      clienteNombre: client.nombre ?? "",
      clienteTelefono: client.telefono ?? "",
      contacto,
      partidas,
      subtotal: sub,
      iva: iv,
      total: tot,
    });

    addVenta({
      folio: result.folio,
      createdAt: result.createdAt,
      fecha,
      clientId: client.id,
      clienteNombre: client.nombre ?? "",
      clienteTelefono: client.telefono ?? "",
      contacto,
      subtotal: sub,
      iva: iv,
      total: tot,
      lines: partidas.map((p) => ({
        productId: "",
        sku: p.sku,
        nombre: p.nombre,
        presentacion: p.presentacion,
        qty: p.qty,
        unitPrice: p.unitPrice,
        lineTotal: p.lineTotal,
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

    window.localStorage.setItem("mxr_last_client_id", client.id);
    window.localStorage.setItem("mxr_last_contacto", contacto);

    clearPosInputs();
    setNotice(
      "Venta generada. Si necesitas volver a imprimir, guarda la evidencia (PDF). Los datos del cliente se administran en la sección Clientes.",
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card
          title="Punto de venta / Cotización"
          right={
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={clearPosCapture}>
                Limpiar
              </Button>
              <Button
                variant="primary"
                disabled={cartView.length === 0}
                onClick={guardarCotizacion}
              >
                Guardar cotización
              </Button>
              <Button
                variant="secondary"
                disabled={cartView.length === 0}
                onClick={generarVenta}
              >
                Venta
              </Button>
            </div>
          }
        >
          {notice ? (
            <div className="mb-4">
              <Callout title="Listo">{notice}</Callout>
            </div>
          ) : null}

          {cartView.length === 0 ? (
            <div className="mb-4">
              <Callout title="Guía rápida">
                1) Selecciona productos usando Categoría → Marca → Productos (o búsqueda por texto). 2)
                Ajusta cantidades/precios en el carrito. 3) Captura # de contacto si aplica. 4) Genera
                Cotización o Venta.
              </Callout>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Cliente (buscar por nombre o teléfono)</Label>
              <Input
                value={clientQuery}
                onChange={(e) => {
                  markActivity();
                  setClientQuery(e.target.value);
                }}
                placeholder="Ej. 9991112233 o Constructora"
              />
            </div>
            <div className="space-y-2">
              <Label>Seleccionar cliente</Label>
              <div className="relative">
                {showStepNombre ? (
                  <div className="pointer-events-none absolute -top-3 left-2 z-10">
                    <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 shadow-sm motion-safe:animate-bounce">
                      <span>Paso 3</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="text-zinc-900"
                      >
                        <path
                          d="M12 5v12m0 0l-6-6m6 6l6-6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Nombre / cliente</span>
                    </div>
                  </div>
                ) : null}

                <Select
                  value={clientId}
                  onChange={(e) => {
                    markActivity();
                    const nextId = e.target.value;
                    setClientId(nextId);
                    setClientQuery("");
                    const nextClient = clients.find((c) => c.id === nextId);
                    if (!contacto.trim() && nextClient?.telefono) {
                      setContacto(nextClient.telefono);
                    }
                  }}
                >
                {filteredClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                    {c.telefono ? ` · ${c.telefono}` : ""}
                  </option>
                ))}
                </Select>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Label># de contacto</Label>
            <div className="relative">
              {showStepContacto ? (
                <div className="pointer-events-none absolute -top-3 left-2 z-10">
                  <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 shadow-sm motion-safe:animate-bounce">
                    <span>Paso 2</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="text-zinc-900"
                    >
                      <path
                        d="M12 5v12m0 0l-6-6m6 6l6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Captura # de contacto</span>
                  </div>
                </div>
              ) : null}

              <Input
                value={contacto}
                onChange={(e) => {
                  markActivity();
                  setContacto(e.target.value);
                }}
                placeholder="Ej. 9991234567"
              />
            </div>
            <div className="text-xs text-zinc-500">
              Tip: si estás en Público general, este teléfono sirve para identificar al cliente y luego lo
              puedes administrar en Clientes.
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Label>Producto (SKU / nombre / presentación)</Label>
            <div className="relative">
              {showTutorialStep1 ? (
                <div className="pointer-events-none absolute -top-3 left-2 z-10">
                  <div className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-700 shadow-sm motion-safe:animate-bounce">
                    <span>Paso 1</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="text-zinc-900"
                    >
                      <path
                        d="M12 5v12m0 0l-6-6m6 6l6-6"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Selecciona productos</span>
                  </div>
                </div>
              ) : null}

              <Input
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                placeholder="Ej. Impermeabilizante 7 años 19L"
              />
            </div>
            <div className="text-xs text-zinc-500">
              Tip: puedes buscar por texto, o usar Categoría → Marca.
            </div>
          </div>

          {productQuery.trim() ? (
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredProducts.slice(0, 6).map((p) => (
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
                      <div className="text-xs text-zinc-500">
                        {p.categoria} · {p.marca}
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
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-4">
              <div>
                <div className="text-xs font-semibold text-zinc-700">Categorías</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {categorias.map((cat) => {
                    const active = cat === selectedCategoria;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCategoria(cat);
                          setSelectedMarca("");
                        }}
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
                  {marcas.length === 0 ? (
                    <div className="text-sm text-zinc-500">Selecciona una categoría.</div>
                  ) : (
                    marcas.map((m) => {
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
                    })
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-700">Productos</div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {productosCategoriaMarca.length === 0 ? (
                    <div className="text-sm text-zinc-500">
                      Selecciona una marca para ver productos.
                    </div>
                  ) : (
                    productosCategoriaMarca.map((p) => (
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
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className="space-y-4">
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
          </div>
        </Card>

        <Card
          title="Carrito"
          right={
            cartView.length > 0 ? (
              <Button variant="secondary" onClick={clearCart}>
                Limpiar
              </Button>
            ) : null
          }
        >
          {cartView.length === 0 ? (
            <div className="text-sm text-zinc-500">Agrega productos para iniciar.</div>
          ) : (
            <div className="space-y-2">
              {cartView.map((line) => (
                <div key={line.product.id} className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-zinc-900">{line.product.nombre}</div>
                    <div className="text-xs text-zinc-500">{line.product.presentacion}</div>
                    <div className="text-xs text-zinc-500">
                      {line.qty} x {formatMXN(line.unitPrice)} · {line.product.presentacion}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-semibold text-zinc-900">{formatMXN(line.lineTotal)}</div>
                    <button
                      type="button"
                      onClick={() => setQty(line.product.id, 0)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-white text-sm font-bold text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
                      title="Eliminar"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Cliente seleccionado">
          <div className="text-sm text-zinc-700">
            <div className="font-semibold text-zinc-900">{selectedClient?.nombre}</div>
            <div className="text-zinc-500">{selectedClient?.telefono || "(sin teléfono)"}</div>
            <div className="text-zinc-500">{contacto || "(sin contacto)"}</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
