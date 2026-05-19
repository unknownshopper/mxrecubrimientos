"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Button, Badge } from "@/components/ui";
import { useDemoStore } from "@/lib/demoStore";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export default function ClientesPage() {
  const { clients, addClient, updateClient } = useDemoStore();

  const [q, setQ] = useState("");

  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoTelefono, setNuevoTelefono] = useState("");
  const [nuevoEmail, setNuevoEmail] = useState("");

  const filtered = useMemo(() => {
    const query = normalize(q);
    if (!query) return clients;
    return clients.filter((c) => {
      const haystack = normalize(`${c.nombre} ${c.telefono} ${c.email ?? ""}`);
      return haystack.includes(query);
    });
  }, [q, clients]);

  function crearCliente() {
    const nombre = nuevoNombre.trim();
    const telefono = nuevoTelefono.trim();
    const email = nuevoEmail.trim();

    if (!nombre) return;

    addClient({ nombre, telefono, email });
    setNuevoNombre("");
    setNuevoTelefono("");
    setNuevoEmail("");
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Clientes">
          <div className="space-y-2">
            <Label>Buscar</Label>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nombre, teléfono o correo"
            />
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
              <div className="col-span-5">Cliente</div>
              <div className="col-span-3">Teléfono</div>
              <div className="col-span-4">Correo</div>
            </div>
            {filtered.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">Sin resultados.</div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((c) => (
                  <div key={c.id} className="grid grid-cols-12 items-center gap-2 px-3 py-2">
                    <div className="col-span-5">
                      <div className="text-sm font-semibold text-zinc-900">{c.nombre}</div>
                      <div className="mt-1">
                        {c.id === "c1" ? (
                          <Badge tone="neutral">Público general</Badge>
                        ) : (
                          <Badge tone="neutral">Cliente</Badge>
                        )}
                      </div>
                    </div>
                    <div className="col-span-3">
                      <Input
                        value={c.telefono}
                        onChange={(e) =>
                          updateClient(c.id, {
                            nombre: c.nombre,
                            telefono: e.target.value,
                            email: c.email ?? "",
                          })
                        }
                      />
                    </div>
                    <div className="col-span-4">
                      <Input
                        value={c.email ?? ""}
                        onChange={(e) =>
                          updateClient(c.id, {
                            nombre: c.nombre,
                            telefono: c.telefono,
                            email: e.target.value,
                          })
                        }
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
        <Card title="Nuevo cliente">
          <div className="space-y-2">
            <div>
              <Label>Nombre</Label>
              <Input value={nuevoNombre} onChange={(e) => setNuevoNombre(e.target.value)} />
            </div>
            <div>
              <Label>Teléfono</Label>
              <Input value={nuevoTelefono} onChange={(e) => setNuevoTelefono(e.target.value)} />
            </div>
            <div>
              <Label>Correo (opcional)</Label>
              <Input value={nuevoEmail} onChange={(e) => setNuevoEmail(e.target.value)} />
            </div>
            <div className="pt-2">
              <Button className="w-full" variant="primary" onClick={crearCliente}>
                Guardar cliente
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
