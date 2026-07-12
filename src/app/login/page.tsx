"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button, Card, Input } from "@/components/ui";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = useMemo(() => searchParams?.get("next") ?? "/pos", [searchParams]);

  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ user, pass, next }),
      });

      if (!res.ok) {
        setError("Usuario o contraseña incorrectos");
        return;
      }

      const data = (await res.json()) as { ok?: boolean; next?: string };
      router.replace(data.next || next || "/pos");
    } catch {
      setError("No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Login">
        <form className="space-y-3" onSubmit={onSubmit}>
          <div>
            <div className="mb-1 text-xs font-semibold text-zinc-700">Usuario</div>
            <Input value={user} onChange={(e) => setUser(e.target.value)} placeholder="Usuario" />
          </div>

          <div>
            <div className="mb-1 text-xs font-semibold text-zinc-700">Contraseña</div>
            <Input
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="••••••"
              type="password"
            />
          </div>

          {error ? <div className="text-sm font-semibold text-red-600">{error}</div> : null}

          <div className="grid grid-cols-1 gap-2">
            <Button variant="primary" disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </Button>
            <Link href="/">
              <Button variant="secondary" type="button" className="w-full">
                Volver
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginInner />
    </Suspense>
  );
}
