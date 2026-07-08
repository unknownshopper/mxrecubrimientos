"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Badge, Callout } from "@/components/ui";
import { useDemoStore, type Factura } from "@/lib/demoStore";
import { formatMXN } from "@/lib/money";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export default function AdminFacturasPage() {
  const { facturas } = useDemoStore();
  const [q, setQ] = useState("");

  const filtered = useMemo((): Factura[] => {
    const query = normalize(q);
    if (!query) return facturas;
    return facturas.filter((f) =>
      normalize(
        `${f.folioVenta} ${f.rfc} ${f.razonSocial} ${f.emailFacturacion} ${f.clienteNombre} ${f.clienteTelefono} ${f.contacto}`,
      ).includes(query),
    );
  }, [q, facturas]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Admin · Facturas (solicitudes)">
          {facturas.length === 0 ? (
            <Callout title="Sin solicitudes">
              Las solicitudes se generan desde la vista pública Facturación.
            </Callout>
          ) : null}

          <div className="space-y-2">
            <Label>Buscar</Label>
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Folio, RFC, razón social, email, cliente o contacto" />
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
              <div className="col-span-4">Venta</div>
              <div className="col-span-5">RFC / Razón social</div>
              <div className="col-span-3 text-right">Total</div>
            </div>

            {filtered.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">Sin resultados.</div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((f) => (
                  <div key={f.id} className="grid grid-cols-12 items-center gap-2 px-3 py-2">
                    <div className="col-span-4">
                      <div className="text-sm font-semibold text-zinc-900">{f.folioVenta}</div>
                      <div className="text-xs text-zinc-500">{f.fechaVenta}</div>
                    </div>
                    <div className="col-span-5">
                      <div className="text-sm font-semibold text-zinc-900">{f.rfc}</div>
                      <div className="text-xs text-zinc-500">{f.razonSocial}</div>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {f.emailFacturacion ? <Badge tone="neutral">{f.emailFacturacion}</Badge> : null}
                        {f.cpFiscal ? <Badge tone="neutral">CP: {f.cpFiscal}</Badge> : null}
                      </div>
                    </div>
                    <div className="col-span-3 text-right text-sm font-semibold text-zinc-900">{formatMXN(f.total)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="Acceso">
          <div className="text-sm text-zinc-600">
            Esta sección es privada para administración. Si la estás viendo sin login, falta habilitar el middleware de protección.
          </div>
        </Card>
      </div>
    </div>
  );
}
