"use client";

import { useMemo, useState } from "react";
import { Card, Button, Badge, Callout } from "@/components/ui";
import { useDemoStore, type Venta } from "@/lib/demoStore";
import { formatMXN } from "@/lib/money";

type Period = "diario" | "semanal" | "mensual";

function ymdMexico(iso: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = fmt.formatToParts(new Date(iso));
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function startOfPeriodMexico(now: Date, period: Period) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);

  if (period === "diario") return d;

  if (period === "mensual") {
    d.setDate(1);
    return d;
  }

  const day = d.getDay();
  const diff = (day + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

export default function VentasPage() {
  const { ventas } = useDemoStore();
  const [period, setPeriod] = useState<Period>("diario");

  const start = useMemo(() => startOfPeriodMexico(new Date(), period), [period]);

  const filtered = useMemo((): Venta[] => {
    const startMs = start.getTime();
    return ventas.filter((v: Venta) => new Date(v.createdAt).getTime() >= startMs);
  }, [ventas, start]);

  const totals = useMemo(() => {
    const total = filtered.reduce((sum: number, v: Venta) => sum + v.total, 0);
    const subtotal = filtered.reduce((sum: number, v: Venta) => sum + v.subtotal, 0);
    const iva = filtered.reduce((sum: number, v: Venta) => sum + v.iva, 0);
    return { subtotal, iva, total };
  }, [filtered]);

  const topClients = useMemo(() => {
    const map = new Map<string, number>();
    for (const v of filtered) {
      const key = (v.clienteNombre || "(sin cliente)").trim() || "(sin cliente)";
      map.set(key, (map.get(key) ?? 0) + v.total);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filtered]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { nombre: string; qty: number }>();

    for (const v of filtered) {
      for (const line of v.lines ?? []) {
        const key = (line.sku || line.nombre || "").trim() || "(sin sku)";
        const prev = map.get(key);
        if (!prev) {
          map.set(key, { nombre: line.nombre || key, qty: line.qty });
        } else {
          map.set(key, { ...prev, qty: prev.qty + line.qty });
        }
      }
    }

    return Array.from(map.entries())
      .map(([sku, data]) => ({ sku, ...data }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [filtered]);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card
          title="Ventas"
          right={
            <div className="flex items-center gap-2">
              <Button
                variant={period === "diario" ? "primary" : "secondary"}
                onClick={() => setPeriod("diario")}
              >
                Diario
              </Button>
              <Button
                variant={period === "semanal" ? "primary" : "secondary"}
                onClick={() => setPeriod("semanal")}
              >
                Semanal
              </Button>
              <Button
                variant={period === "mensual" ? "primary" : "secondary"}
                onClick={() => setPeriod("mensual")}
              >
                Mensual
              </Button>
            </div>
          }
        >
          {ventas.length === 0 ? (
            <Callout title="Aún no hay ventas registradas">
              Genera una venta desde la sección POS (botón “Venta”). Aquí se reflejarán para reporteo.
            </Callout>
          ) : null}

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs font-semibold text-zinc-600">Subtotal</div>
              <div className="mt-1 text-lg font-bold text-zinc-900">{formatMXN(totals.subtotal)}</div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs font-semibold text-zinc-600">IVA</div>
              <div className="mt-1 text-lg font-bold text-zinc-900">{formatMXN(totals.iva)}</div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
              <div className="text-xs font-semibold text-zinc-600">Total</div>
              <div className="mt-1 text-lg font-bold text-zinc-900">{formatMXN(totals.total)}</div>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
              <div className="col-span-4">Folio</div>
              <div className="col-span-5">Cliente</div>
              <div className="col-span-3 text-right">Total</div>
            </div>

            {filtered.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">
                Sin ventas en este periodo.
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((v) => (
                  <div key={v.id} className="grid grid-cols-12 items-center gap-2 px-3 py-2">
                    <div className="col-span-4">
                      <div className="text-sm font-semibold text-zinc-900">{v.folio}</div>
                      <div className="text-xs text-zinc-500">
                        {v.fecha} · {ymdMexico(v.createdAt)}
                      </div>
                    </div>
                    <div className="col-span-5">
                      <div className="text-sm font-semibold text-zinc-900">
                        {v.clienteNombre || "(sin cliente)"}
                      </div>
                      <div className="text-xs text-zinc-500">{v.contacto ? `Contacto: ${v.contacto}` : ""}</div>
                    </div>
                    <div className="col-span-3 text-right text-sm font-semibold text-zinc-900">
                      {formatMXN(v.total)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="Resumen">
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral">Periodo: {period}</Badge>
            <Badge tone="neutral">Ventas: {filtered.length}</Badge>
          </div>
          <div className="mt-3 text-sm text-zinc-600">
            Acumulado desde <span className="font-semibold text-zinc-900">{start.toLocaleDateString("es-MX")}</span>.
          </div>
        </Card>

        <Card title="Top clientes">
          {topClients.length === 0 ? (
            <div className="text-sm text-zinc-500">Sin datos.</div>
          ) : (
            <div className="space-y-2">
              {topClients.map(([name, amount]) => (
                <div key={name} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0 truncate font-semibold text-zinc-900">{name}</div>
                  <div className="whitespace-nowrap font-semibold text-zinc-900">{formatMXN(amount)}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Top productos más vendidos">
          {topProducts.length === 0 ? (
            <div className="text-sm text-zinc-500">Sin datos.</div>
          ) : (
            <div className="space-y-2">
              {topProducts.map((p) => (
                <div key={p.sku} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-zinc-900">{p.nombre}</div>
                    <div className="truncate text-xs text-zinc-500">{p.sku}</div>
                  </div>
                  <div className="whitespace-nowrap font-semibold text-zinc-900">{p.qty}</div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
