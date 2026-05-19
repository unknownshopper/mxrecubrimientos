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

          <nav className="hidden items-center gap-1 sm:flex">
            <NavLink href="/" label="Inicio" />
            <NavLink href="/pos" label="POS" />
            <NavLink href="/inventario" label="Inventario" />
            <NavLink href="/clientes" label="Clientes" />
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="secondary" disabled title="Login (próximamente)">
              Login
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 py-4">{children}</div>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div className="text-xs text-zinc-500">MX Recubrimientos · Demo</div>
          <div className="flex items-center gap-2">
            <div className="relative h-6 w-6 overflow-hidden rounded-md border border-zinc-200 bg-white">
              <Image src="/tuslogo.png" alt="The Unknown Shopper" fill sizes="24px" />
            </div>
            <div className="text-xs text-zinc-500">The Unknown Shopper · the@unknownshoppers.com</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
