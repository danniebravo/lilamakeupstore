import Estrella from "./Estrella";
import { agotado, type Product } from "@/lib/types";

export function descuento(p: Pick<Product, "precio" | "precio_antes">) {
  return p.precio_antes && p.precio_antes > p.precio ? Math.round((1 - p.precio / p.precio_antes) * 100) : 0;
}

// Badges de la tarjeta (sm) y de la ficha (lg). Agotado es gris y no lleva CTA.
export default function Badges({ p, size = "sm" }: { p: Product; size?: "sm" | "lg" }) {
  const off = descuento(p);
  const cls = `inline-flex items-center gap-1 px-2 font-medium uppercase tracking-[0.12em] ${size === "lg" ? "h-7 text-[0.6875rem]" : "h-6 text-[0.625rem]"}`;
  if (!p.nuevo && !off && !agotado(p)) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {p.nuevo && (
        <span className={`${cls} bg-vino text-fondo`}>
          <Estrella className="h-[1em] w-[1em] text-acento" /> Nuevo
        </span>
      )}
      {off > 0 && <span className={`${cls} bg-acento text-vino`}>-{off}%</span>}
      {agotado(p) && (
        <span className={`${cls} bg-[#5C4650] text-white`}>
          <span aria-hidden="true">●</span> Agotado
        </span>
      )}
    </div>
  );
}
