"use client";

import { useMemo, useState } from "react";
import { Card, Input, Label, Button, Badge, Callout } from "@/components/ui";
import { useDemoStore } from "@/lib/demoStore";

function normalize(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export default function ClientesPage() {
  const { clients, addClient, updateClient, ensureNoFacturaClient, deleteClients } = useDemoStore();

  const [q, setQ] = useState("");

  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoTelefono, setNuevoTelefono] = useState("");
  const [nuevoEmail, setNuevoEmail] = useState("");
  const [nuevoTipo, setNuevoTipo] = useState<"no_factura" | "factura">("no_factura");

  const [nuevoRfc, setNuevoRfc] = useState("");
  const [nuevoRazonSocial, setNuevoRazonSocial] = useState("");
  const [nuevoRegimenFiscal, setNuevoRegimenFiscal] = useState("");
  const [nuevoUsoCfdi, setNuevoUsoCfdi] = useState("");
  const [nuevoCpFiscal, setNuevoCpFiscal] = useState("");
  const [nuevoEmailFacturacion, setNuevoEmailFacturacion] = useState("");

  const [fiscalClientId, setFiscalClientId] = useState<string>("");

  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const query = normalize(q);
    if (!query) return clients;
    return clients.filter((c) => {
      const haystack = normalize(`${c.nombre} ${c.telefono} ${c.email ?? ""}`);
      return haystack.includes(query);
    });
  }, [q, clients]);

  const filteredSelectableIds = useMemo(() => {
    return filtered.map((c) => c.id).filter((id) => id !== "c1");
  }, [filtered]);

  const selectedCount = useMemo(() => {
    return Object.entries(selectedIds).filter(([, v]) => v).length;
  }, [selectedIds]);

  const allFilteredSelected = useMemo(() => {
    if (filteredSelectableIds.length === 0) return false;
    return filteredSelectableIds.every((id) => selectedIds[id]);
  }, [filteredSelectableIds, selectedIds]);

  function toggleSelectAllFiltered() {
    setSelectedIds((prev) => {
      const next = { ...prev };
      const shouldSelect = !allFilteredSelected;
      for (const id of filteredSelectableIds) next[id] = shouldSelect;
      return next;
    });
  }

  function eliminarSeleccionados() {
    const ids = Object.entries(selectedIds)
      .filter(([, v]) => v)
      .map(([id]) => id)
      .filter((id) => id !== "c1");
    if (ids.length === 0) return;
    deleteClients(ids);
    setSelectedIds({});
  }

  function crearCliente() {
    const nombre = nuevoNombre.trim();
    const telefono = nuevoTelefono.trim();
    const email = nuevoEmail.trim();

    if (nuevoTipo === "no_factura") {
      if (!telefono && !nombre) return;
      ensureNoFacturaClient({ telefono, nombre });
    } else {
      if (!nombre) return;
      const rfc = nuevoRfc.trim();
      const razonSocial = nuevoRazonSocial.trim();
      if (!rfc || !razonSocial) return;
      const created = addClient({
        nombre,
        telefono,
        email,
        tipo: "factura",
        rfc,
        razonSocial,
        regimenFiscal: nuevoRegimenFiscal.trim(),
        usoCfdi: nuevoUsoCfdi.trim(),
        cpFiscal: nuevoCpFiscal.trim(),
        emailFacturacion: nuevoEmailFacturacion.trim(),
      });
      setFiscalClientId(created.id);
    }

    setNuevoNombre("");
    setNuevoTelefono("");
    setNuevoEmail("");
    setNuevoTipo("no_factura");

    setNuevoRfc("");
    setNuevoRazonSocial("");
    setNuevoRegimenFiscal("");
    setNuevoUsoCfdi("");
    setNuevoCpFiscal("");
    setNuevoEmailFacturacion("");
  }

  const fiscalClient = useMemo(() => {
    if (!fiscalClientId) return null;
    return clients.find((c) => c.id === fiscalClientId) ?? null;
  }, [clients, fiscalClientId]);

  function updateFiscal(patch: {
    rfc?: string;
    razonSocial?: string;
    regimenFiscal?: string;
    usoCfdi?: string;
    cpFiscal?: string;
    emailFacturacion?: string;
  }) {
    if (!fiscalClient) return;
    updateClient(fiscalClient.id, {
      nombre: fiscalClient.nombre,
      telefono: fiscalClient.telefono,
      email: fiscalClient.email ?? "",
      tipo: fiscalClient.tipo,
      aliases: fiscalClient.aliases ?? [],
      rfc: patch.rfc ?? fiscalClient.rfc ?? "",
      razonSocial: patch.razonSocial ?? fiscalClient.razonSocial ?? "",
      regimenFiscal: patch.regimenFiscal ?? fiscalClient.regimenFiscal ?? "",
      usoCfdi: patch.usoCfdi ?? fiscalClient.usoCfdi ?? "",
      cpFiscal: patch.cpFiscal ?? fiscalClient.cpFiscal ?? "",
      emailFacturacion: patch.emailFacturacion ?? fiscalClient.emailFacturacion ?? "",
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Clientes">
          <div className="mb-4">
            <Callout title="¿Para qué sirve esta sección?">
              Aquí administras tus clientes. “MO” son clientes de mostrador (no factura) y “CLI” son
              clientes que facturan. Desde POS, si capturas un teléfono en Público general, el sistema
              lo registra como MO para futuras compras y lo puedes convertir a CLI cuando lo necesites.
            </Callout>
          </div>

          <div className="space-y-2">
            <Label>Buscar</Label>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nombre, teléfono o correo"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={toggleSelectAllFiltered}>
              {allFilteredSelected ? "Quitar selección" : "Seleccionar todos"}
            </Button>
            <Button
              variant="secondary"
              onClick={eliminarSeleccionados}
              disabled={selectedCount === 0}
            >
              Eliminar seleccionados
            </Button>
            <div className="text-xs text-zinc-500">Seleccionados: {selectedCount}</div>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white">
            <div className="grid grid-cols-12 gap-2 border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700">
              <div className="col-span-1"></div>
              <div className="col-span-3">Cliente</div>
              <div className="col-span-2">Tipo</div>
              <div className="col-span-2">Teléfono</div>
              <div className="col-span-2">Correo</div>
              <div className="col-span-2">Alias</div>
            </div>
            {filtered.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">Sin resultados.</div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filtered.map((c) => (
                  <div key={c.id} className="grid grid-cols-12 items-center gap-2 px-3 py-2">
                    <div className="col-span-1">
                      {c.id === "c1" ? null : (
                        <input
                          type="checkbox"
                          checked={Boolean(selectedIds[c.id])}
                          onChange={(e) =>
                            setSelectedIds((prev) => ({ ...prev, [c.id]: e.target.checked }))
                          }
                        />
                      )}
                    </div>

                    <div className="col-span-3">
                      <Input
                        value={c.nombre}
                        onChange={(e) =>
                          updateClient(c.id, {
                            nombre: e.target.value,
                            telefono: c.telefono,
                            email: c.email ?? "",
                            tipo: c.tipo,
                            aliases: c.aliases ?? [],
                          })
                        }
                      />
                      <div className="mt-1">
                        <Badge tone="neutral">{c.id === "c1" ? "Público" : "Contacto"}</Badge>
                      </div>
                    </div>

                    <div className="col-span-2">
                      <select
                        value={c.tipo}
                        onChange={(e) =>
                          updateClient(c.id, {
                            nombre: c.nombre,
                            telefono: c.telefono,
                            email: c.email ?? "",
                            tipo: e.target.value as "no_factura" | "factura",
                            aliases: c.aliases ?? [],
                          })
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-white px-2 py-2 text-sm"
                      >
                        <option value="no_factura">MO</option>
                        <option value="factura">CLI</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <Input
                        value={c.telefono}
                        onChange={(e) =>
                          updateClient(c.id, {
                            nombre: c.nombre,
                            telefono: e.target.value,
                            email: c.email ?? "",
                            tipo: c.tipo,
                            aliases: c.aliases ?? [],
                          })
                        }
                      />
                    </div>

                    <div className="col-span-2">
                      <Input
                        value={c.email ?? ""}
                        onChange={(e) =>
                          updateClient(c.id, {
                            nombre: c.nombre,
                            telefono: c.telefono,
                            email: e.target.value,
                            tipo: c.tipo,
                            aliases: c.aliases ?? [],
                          })
                        }
                      />
                    </div>

                    <div className="col-span-2">
                      <Input
                        value={(c.aliases ?? []).join(", ")}
                        onChange={(e) => {
                          const aliases = e.target.value
                            .split(",")
                            .map((x) => x.trim())
                            .filter(Boolean);
                          updateClient(c.id, {
                            nombre: c.nombre,
                            telefono: c.telefono,
                            email: c.email ?? "",
                            tipo: c.tipo,
                            aliases,
                          });
                        }}
                        placeholder="Alias"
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
              <Label>Tipo</Label>
              <select
                value={nuevoTipo}
                onChange={(e) => setNuevoTipo(e.target.value as "no_factura" | "factura")}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm"
              >
                <option value="no_factura">No factura</option>
                <option value="factura">Factura</option>
              </select>
            </div>
            <div>
              <Label>Correo (opcional)</Label>
              <Input value={nuevoEmail} onChange={(e) => setNuevoEmail(e.target.value)} />
            </div>

            {nuevoTipo === "factura" ? (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="text-xs font-semibold text-zinc-800">Datos fiscales (CFDI)</div>
                <div className="mt-2 space-y-2">
                  <div>
                    <Label>RFC</Label>
                    <Input value={nuevoRfc} onChange={(e) => setNuevoRfc(e.target.value)} />
                  </div>
                  <div>
                    <Label>Razón social</Label>
                    <Input
                      value={nuevoRazonSocial}
                      onChange={(e) => setNuevoRazonSocial(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Código postal (domicilio fiscal)</Label>
                    <Input value={nuevoCpFiscal} onChange={(e) => setNuevoCpFiscal(e.target.value)} />
                  </div>
                  <div>
                    <Label>Régimen fiscal</Label>
                    <Input
                      value={nuevoRegimenFiscal}
                      onChange={(e) => setNuevoRegimenFiscal(e.target.value)}
                      placeholder="Ej. 601 - General de Ley Personas Morales"
                    />
                  </div>
                  <div>
                    <Label>Uso CFDI</Label>
                    <Input
                      value={nuevoUsoCfdi}
                      onChange={(e) => setNuevoUsoCfdi(e.target.value)}
                      placeholder="Ej. G03 - Gastos en general"
                    />
                  </div>
                  <div>
                    <Label>Correo de facturación (opcional)</Label>
                    <Input
                      value={nuevoEmailFacturacion}
                      onChange={(e) => setNuevoEmailFacturacion(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ) : null}
            <div className="pt-2">
              <Button className="w-full" variant="primary" onClick={crearCliente}>
                Guardar cliente
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Datos fiscales">
          <div className="space-y-3">
            <div>
              <Label>Cliente</Label>
              <select
                value={fiscalClientId}
                onChange={(e) => setFiscalClientId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">Selecciona…</option>
                {clients
                  .filter((c) => c.id !== "c1")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                      {c.tipo === "factura" ? " · CLI" : " · MO"}
                    </option>
                  ))}
              </select>
            </div>

            {!fiscalClient ? (
              <div className="text-sm text-zinc-500">Selecciona un cliente para editar sus datos fiscales.</div>
            ) : (
              <div className="space-y-2">
                <div>
                  <Label>RFC</Label>
                  <Input value={fiscalClient.rfc ?? ""} onChange={(e) => updateFiscal({ rfc: e.target.value })} />
                </div>
                <div>
                  <Label>Razón social</Label>
                  <Input
                    value={fiscalClient.razonSocial ?? ""}
                    onChange={(e) => updateFiscal({ razonSocial: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Código postal (domicilio fiscal)</Label>
                  <Input
                    value={fiscalClient.cpFiscal ?? ""}
                    onChange={(e) => updateFiscal({ cpFiscal: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Régimen fiscal</Label>
                  <Input
                    value={fiscalClient.regimenFiscal ?? ""}
                    onChange={(e) => updateFiscal({ regimenFiscal: e.target.value })}
                    placeholder="Ej. 601 - General de Ley Personas Morales"
                  />
                </div>
                <div>
                  <Label>Uso CFDI</Label>
                  <Input
                    value={fiscalClient.usoCfdi ?? ""}
                    onChange={(e) => updateFiscal({ usoCfdi: e.target.value })}
                    placeholder="Ej. G03 - Gastos en general"
                  />
                </div>
                <div>
                  <Label>Correo de facturación (opcional)</Label>
                  <Input
                    value={fiscalClient.emailFacturacion ?? ""}
                    onChange={(e) => updateFiscal({ emailFacturacion: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
