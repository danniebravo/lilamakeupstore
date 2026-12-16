"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { cop, type Showcase } from "@/lib/types";
import { actualizar, listarCajitas } from "@/lib/admin/db";
import { Aviso, Interruptor, mensajeError } from "@/components/admin/ui";

export default function CajitasLista() {
  const [cajitas, setCajitas] = useState<Showcase[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      setCajitas(await listarCajitas());
      setError(null);
    } catch (e) {
      setError(mensajeError(e));
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function activar(c: Showcase, activo: boolean) {
    setCajitas((prev) => prev?.map((x) => (x.id === c.id ? { ...x, activo } : x)) ?? null);
    try {
      await actualizar("showcase", c.id, { activo });
    } catch (e) {
      setError(mensajeError(e));
      cargar();
    }
  }

  if (cajitas === null && !error) return <p className="py-10 text-center">Cargando cajitas…</p>;

  return (
    <div className="flex flex-col gap-4">
      {error && <Aviso tipo="error">{error}</Aviso>}
      {cajitas?.length === 0 && <p className="text-vino/70">Todavía no hay cajitas. Agrega la primera.</p>}
      <ul className="flex flex-col gap-3">
        {cajitas?.map((c) => (
          <li key={c.id} className="flex flex-col gap-3 rounded-2xl border border-malva/40 bg-white/70 p-4">
            <div>
              <p className="font-display text-2xl leading-tight">{c.nombre}</p>
              <p className="text-sm text-vino/70">
                {c.precio != null ? cop(c.precio) : "Sin precio"} · {c.stock === 0 ? "Agotada" : `${c.stock} en stock`}
              </p>
            </div>
            <Interruptor
              checked={c.activo}
              onChange={(v) => activar(c, v)}
              etiquetaOn="En la portada"
              etiquetaOff="Fuera de la portada"
            />
            <Link
              href={`/admin/cajitas/${c.id}`}
              className="inline-flex min-h-12 items-center self-start rounded-full border-2 border-vino px-5 font-medium"
            >
              Editar
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
