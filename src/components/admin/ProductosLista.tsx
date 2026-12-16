"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { agotado, cop, type Category } from "@/lib/types";
import {
  actualizar,
  importarCatalogo,
  listarCategorias,
  listarProductos,
  type ProductoFila,
} from "@/lib/admin/db";
import { Aviso, Boton, Interruptor, inputCls, mensajeError } from "@/components/admin/ui";

export default function ProductosLista() {
  const [productos, setProductos] = useState<ProductoFila[] | null>(null);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [importando, setImportando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([listarProductos(), listarCategorias()]);
      setProductos(p);
      setCategorias(c);
      setError(null);
    } catch (e) {
      setError(mensajeError(e));
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Cambio optimista: la pantalla responde al tiro y, si falla, vuelve a cargar lo real.
  async function cambiar(p: ProductoFila, cambios: Partial<ProductoFila>) {
    setError(null);
    setProductos((prev) => prev?.map((x) => (x.id === p.id ? { ...x, ...cambios } : x)) ?? null);
    try {
      await actualizar("products", p.id, cambios);
    } catch (e) {
      setError(mensajeError(e));
      cargar();
    }
  }

  async function importar() {
    if (!confirm("Se cargarán unos 45 productos de ejemplo del catálogo. ¿Continuar?")) return;
    setImportando(true);
    setError(null);
    try {
      await importarCatalogo();
      await cargar();
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setImportando(false);
    }
  }

  if (productos === null && !error) return <p className="py-10 text-center">Cargando productos…</p>;

  const texto = busqueda.trim().toLowerCase();
  const visibles = (productos ?? []).filter(
    (p) =>
      (!categoria || p.category_id === categoria) &&
      (!texto || `${p.nombre} ${p.marca}`.toLowerCase().includes(texto)),
  );

  return (
    <div className="flex flex-col gap-4">
      {error && <Aviso tipo="error">{error}</Aviso>}

      {productos?.length === 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-malva/50 bg-white/70 p-4">
          <p>Todavía no hay productos. Puedes cargar el catálogo inicial para empezar y editarlo después.</p>
          <Boton onClick={importar} disabled={importando}>
            {importando ? "Importando…" : "Importar catálogo inicial"}
          </Boton>
        </div>
      )}

      {(productos?.length ?? 0) > 0 && (
        <>
          <input
            type="search"
            placeholder="Buscar por nombre o marca"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className={inputCls}
          />
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className={inputCls}>
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
          {visibles.length === 0 && <p className="text-center text-vino/70">No hay productos con ese filtro.</p>}
        </>
      )}

      <ul className="flex flex-col gap-3">
        {visibles.map((p) => (
          <li key={p.id} className="flex gap-3 rounded-2xl border border-malva/40 bg-white/70 p-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-fondo">
              {p.imagenes[0] ? (
                <img src={p.imagenes[0]} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-center text-xs text-vino/60">Sin foto</div>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div>
                <p className="font-medium leading-tight">{p.nombre}</p>
                <p className="text-sm text-vino/70">
                  {p.marca} · {cop(p.precio)}
                  {!p.publicado && " · oculto"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Interruptor
                  checked={p.disponible}
                  onChange={(v) => cambiar(p, { disponible: v })}
                  etiquetaOn="Disponible"
                  etiquetaOff="Agotado"
                />
                <label className="flex items-center gap-2 text-sm font-medium">
                  Stock
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    defaultValue={p.stock}
                    onBlur={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isInteger(n) && n >= 0 && n !== p.stock) cambiar(p, { stock: n });
                      else e.target.value = String(p.stock);
                    }}
                    className="h-12 w-24 rounded-xl border border-malva/50 bg-white px-3 text-base"
                  />
                </label>
              </div>
              {agotado(p) && p.disponible && (
                <p className="text-sm text-vino/70">Sin stock: en la tienda aparece como agotado.</p>
              )}
              <Link
                href={`/admin/productos/${p.id}`}
                className="inline-flex min-h-12 items-center self-start rounded-full border-2 border-vino px-5 font-medium"
              >
                Editar
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
