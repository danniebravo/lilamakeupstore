"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Category } from "@/lib/types";
import { eliminarCategoria, guardarCategoria, listarCategorias } from "@/lib/admin/db";
import { Aviso, Boton, Campo, inputCls, mensajeError } from "@/components/admin/ui";

export default function CategoriasPanel() {
  const [categorias, setCategorias] = useState<Category[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nueva, setNueva] = useState("");

  const cargar = useCallback(async () => {
    try {
      setCategorias(await listarCategorias());
      setError(null);
    } catch (e) {
      setError(mensajeError(e));
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function crear(e: FormEvent) {
    e.preventDefault();
    if (!nueva.trim()) return setError("Escribe el nombre de la categoría.");
    try {
      await guardarCategoria(null, { nombre: nueva.trim(), orden: (categorias?.length ?? 0) + 1 });
      setNueva("");
      await cargar();
    } catch (err) {
      setError(mensajeError(err));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <Aviso tipo="error">{error}</Aviso>}
      {categorias?.length === 0 && <p className="text-vino/70">Todavía no hay categorías.</p>}
      <ul className="flex flex-col gap-3">
        {categorias?.map((c) => (
          <FilaCategoria key={c.id} categoria={c} onCambio={cargar} onError={setError} />
        ))}
      </ul>
      <form onSubmit={crear} className="flex flex-col gap-3 rounded-2xl border border-dashed border-malva p-4">
        <p className="font-display text-2xl">Nueva categoría</p>
        <Campo label="Nombre">
          <input className={inputCls} value={nueva} onChange={(e) => setNueva(e.target.value)} placeholder="Ej. Labios" />
        </Campo>
        <Boton type="submit">Agregar categoría</Boton>
      </form>
    </div>
  );
}

function FilaCategoria({
  categoria,
  onCambio,
  onError,
}: {
  categoria: Category;
  onCambio: () => Promise<void>;
  onError: (m: string) => void;
}) {
  const [nombre, setNombre] = useState(categoria.nombre);
  const [orden, setOrden] = useState(String(categoria.orden));
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!nombre.trim()) return onError("El nombre no puede quedar vacío.");
    setGuardando(true);
    try {
      await guardarCategoria(categoria.id, { nombre: nombre.trim(), orden: Number(orden) || 0 });
      await onCambio();
    } catch (e) {
      onError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!confirm(`¿Eliminar la categoría "${categoria.nombre}"? Sus productos no se borran, quedan sin categoría.`)) return;
    try {
      await eliminarCategoria(categoria.id);
      await onCambio();
    } catch (e) {
      onError(mensajeError(e));
    }
  }

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-malva/40 bg-white/70 p-4">
      <Campo label="Nombre">
        <input className={inputCls} value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </Campo>
      <Campo label="Orden" ayuda="El número más bajo sale primero.">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          className={inputCls}
          value={orden}
          onChange={(e) => setOrden(e.target.value)}
        />
      </Campo>
      <div className="flex flex-wrap gap-2">
        <Boton variante="secundario" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </Boton>
        <Boton variante="peligro" onClick={borrar}>
          Eliminar
        </Boton>
      </div>
    </li>
  );
}
