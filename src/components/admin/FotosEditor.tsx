"use client";

import { useState } from "react";
import { subirArchivo } from "@/lib/admin/db";
import { comprimirAWebP, etiquetaFoto, moverItem } from "@/lib/admin/fotos";
import { Aviso, mensajeError } from "@/components/admin/ui";

type Props = { fotos: string[]; onCambio: (nuevas: string[]) => Promise<void>; bloqueado: boolean };

export default function FotosEditor({ fotos, onCambio, bloqueado }: Props) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [desde, setDesde] = useState<number | null>(null);

  async function aplicar(nuevas: string[]) {
    setOcupado(true);
    setError(null);
    try {
      await onCambio(nuevas);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupado(false);
    }
  }

  async function agregar(archivos: FileList | null) {
    if (!archivos?.length) return;
    setOcupado(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const f of Array.from(archivos)) urls.push(await subirArchivo(await comprimirAWebP(f), "productos"));
      await onCambio([...fotos, ...urls]);
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setOcupado(false);
    }
  }

  if (bloqueado) {
    return <p className="text-sm text-vino/70">Guarda el producto primero. Después podrás agregar sus fotos.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-vino/80">
        La 1.ª foto es la principal. La 2.ª aparece cuando el cliente pasa el mouse por encima (en computador). Arrastra
        una foto o usa los botones para cambiar el orden.
      </p>
      {error && <Aviso tipo="error">{error}</Aviso>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {fotos.map((url, i) => (
          <li
            key={url}
            draggable
            onDragStart={() => setDesde(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (desde !== null) aplicar(moverItem(fotos, desde, i));
              setDesde(null);
            }}
            className="flex flex-col gap-2 rounded-xl border border-malva/40 bg-white p-2"
          >
            <div className="relative aspect-square overflow-hidden rounded-lg bg-fondo">
              <img src={url} alt={etiquetaFoto(i)} className="h-full w-full object-contain" />
              <span
                className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-xs font-medium ${
                  i === 0 ? "bg-acento text-vino" : "bg-vino text-fondo"
                }`}
              >
                {etiquetaFoto(i)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={ocupado || i === 0}
                onClick={() => aplicar(moverItem(fotos, i, i - 1))}
                className="min-h-11 rounded-lg border border-vino/40 text-sm font-medium disabled:opacity-40"
              >
                Subir
              </button>
              <button
                type="button"
                disabled={ocupado || i === fotos.length - 1}
                onClick={() => aplicar(moverItem(fotos, i, i + 1))}
                className="min-h-11 rounded-lg border border-vino/40 text-sm font-medium disabled:opacity-40"
              >
                Bajar
              </button>
              <button
                type="button"
                disabled={ocupado}
                onClick={() => aplicar(fotos.filter((_, j) => j !== i))}
                className="min-h-11 rounded-lg border border-vino/40 text-sm font-medium disabled:opacity-40"
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
        <li className="aspect-square">
          <label
            className={`flex h-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-malva p-2 text-center text-sm font-medium ${
              ocupado ? "opacity-50" : ""
            }`}
          >
            {ocupado ? "Subiendo…" : "+ Agregar foto"}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={ocupado}
              className="sr-only"
              onChange={(e) => {
                agregar(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </li>
      </ul>
    </div>
  );
}
