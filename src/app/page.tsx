import Link from "next/link";
import { Card, Button, Badge } from "@/components/ui";

export default function Home() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card title="Inicio">
          <div className="space-y-3">
            <div className="text-sm text-zinc-700">
              Sistema demo para MX Recubrimientos orientado a operación rápida en mostrador:
              inventario, carrito, cobro y documentos.
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="neutral">UI clara</Badge>
              <Badge tone="neutral">Menos clicks</Badge>
              <Badge tone="neutral">IVA 16% automático</Badge>
              <Badge tone="neutral">Sin login (por ahora)</Badge>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link href="/inventario">
                <Button className="w-full" variant="primary">
                  Ver inventario y crear pedido
                </Button>
              </Link>
              <Link href="/pos">
                <Button className="w-full" variant="secondary">
                  Ir a POS (cotización)
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card title="Login (próximamente)">
          <div className="text-sm text-zinc-600">
            En fase 2 se activan usuarios y permisos: admin, dirección, caja, ventas y almacén.
          </div>
          <div className="mt-3">
            <Button disabled className="w-full" variant="secondary">
              Iniciar sesión
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
