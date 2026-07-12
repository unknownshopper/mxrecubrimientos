"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
        active ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100"
      }`}
    >
      {label}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublic =
    pathname === "/" ||
    pathname.startsWith("/facturacion") ||
    pathname.startsWith("/landing-2") ||
    pathname.startsWith("/login");

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="relative h-9 w-9 overflow-hidden rounded-md border border-zinc-200 bg-white">
              <Image src="/logo.png" alt="MX Recubrimientos" fill sizes="36px" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-zinc-900">MX Recubrimientos</div>
              <div className="text-xs text-zinc-500">Demo</div>
            </div>
          </div>

          {isPublic ? (
            <div />
          ) : (
            <nav className="hidden items-center gap-1 sm:flex">
              <NavLink href="/pos" label="Inicio" />
              <NavLink href="/pos" label="POS" />
              <NavLink href="/cotizaciones" label="Cotizaciones" />
              <NavLink href="/inventario" label="Inventario" />
              <NavLink href="/ventas" label="Ventas" />
              <NavLink href="/facturacion" label="Facturación" />
              <NavLink href="/clientes" label="Clientes" />
            </nav>
          )}

          <div className="flex items-center gap-2">
            {isPublic ? (
              <>
                <Link href="/facturacion">
                  <Button variant="primary" title="Facturar una compra">
                    Facturación
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="secondary" title="Acceso al sistema">
                    Login
                  </Button>
                </Link>
              </>
            ) : (
              <Button variant="secondary" onClick={logout} title="Cerrar sesión">
                Salir
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 py-4">{children}</div>

      {isPublic ? null : (
        <footer className="border-t border-zinc-200 bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center justify-between gap-3 sm:justify-start">
                <div className="text-xs text-zinc-600">
                  <div className="font-semibold text-zinc-900">MX Recubrimientos</div>
                  <div className="text-zinc-500">Sistema POS · Demo</div>
                </div>

                <div className="hidden text-xs text-zinc-400 sm:block">|</div>

                <div className="hidden text-xs text-zinc-500 sm:block">
                  <div className="font-semibold text-zinc-700">Accesos rápidos</div>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1">
                    <Link href="/pos" className="hover:text-zinc-900">POS</Link>
                    <Link href="/cotizaciones" className="hover:text-zinc-900">Cotizaciones</Link>
                    <Link href="/inventario" className="hover:text-zinc-900">Inventario</Link>
                    <Link href="/ventas" className="hover:text-zinc-900">Ventas</Link>
                    <Link href="/facturacion" className="hover:text-zinc-900">Facturación</Link>
                    <Link href="/clientes" className="hover:text-zinc-900">Clientes</Link>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="flex items-center gap-2">
                  <div className="relative h-7 w-20 overflow-hidden rounded-md border border-zinc-200 bg-white">
                    <Image src="/tuslogo.png" alt="The Unknown Shopper" fill sizes="80px" />
                  </div>
                  <div className="text-xs text-zinc-500">
                    <div className="font-semibold text-zinc-700">The Unknown Shopper</div>
                    <div className="text-zinc-500">the@unknownshoppers.com</div>
                  </div>
                </div>

                <div className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-600">
                  Build demo
                </div>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
