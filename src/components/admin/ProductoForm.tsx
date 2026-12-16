"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Category, Product } from "@/lib/types";
import {
  actualizar,
  eliminarProducto,
  guardarProducto,
  listarCategorias,
  obtenerProducto,
  subirArchivo,
  type ProductoDatos,
  type VarianteDatos,
} from "@/lib/admin/db";
import { comprimirAWebP } from "@/lib/admin/fotos";
import { Aviso, Boton, Campo, Interruptor, Seccion, inputCls, mensajeError } from "@/components/admin/ui";
import FotosEditor from "@/components/admin/FotosEditor";

type VarB = { id?: string; nombre: string; color_hex: string; stock: string; imagen: string | null };
type B = {
  nombre: string;
  marca: string;
  category_id: string;
  pitch: string;
  descripcion: string;
  modo_uso: string;
  precio: string;
  precio_antes: string;
  disponible: boolean;
  stock: string;
  destacado: boolean;
  nuevo: boolean;
  publicado: boolean;
  imagenes: string[];
  variantes: VarB[];
};

const VACIO: B = {
  nombre: "",
  marca: "",
  category_id: "",
  pitch: "",
  descripcion: "",
  modo_uso: "",
  precio: "",
  precio_antes: "",
  disponible: true,
  stock: "0",
  destacado: false,
  nuevo: false,
  publicado: true,
  imagenes: [],
  variantes: [],
};

// Campos numéricos vacíos = null; el resto se valida antes de guardar.
const aNumero = (s: string) => (s.trim() === "" ? null : Number(s));
const esEntero = (n: number | null) => n !== null && Number.isInteger(n) && n >= 0;

function aBorrador(p: Product): B {
  return {
    nombre: p.nombre,
    marca: p.marca,
    category_id: p.category_id ?? "",
    pitch: p.pitch ?? "",
    descripcion: p.descripcion ?? "",
    modo_uso: p.modo_uso ?? "",
    precio: String(p.precio),
    precio_antes: p.precio_antes == null ? "" : String(p.precio_antes),
    disponible: p.disponible,
    stock: String(p.stock),
    destacado: p.destacado,
    nuevo: p.nuevo,
    publicado: p.publicado,
    imagenes: p.imagenes ?? [],
    variantes: (p.variants ?? [])
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((v) => ({ id: v.id, nombre: v.nombre, color_hex: v.color_hex ?? "", stock: String(v.stock), imagen: v.imagen })),
  };
}

function validar(b: B): string | null {
  if (!b.nombre.trim() || !b.marca.trim()) return "Escribe el nombre y la marca del producto.";
  const precio = aNumero(b.precio);
  if (!esEntero(precio)) return "Escribe el precio en pesos, sin puntos ni comas (ej. 38000).";
  const antes = aNumero(b.precio_antes);
  if (antes !== null && !esEntero(antes)) return "El precio antes debe ser un número entero, o déjalo vacío.";
  if (!esEntero(aNumero(b.stock))) return "El stock debe ser un número entero (0 o más).";
  if (b.variantes.some((v) => !v.nombre.trim())) return "Cada tono necesita un nombre.";
  if (b.variantes.some((v) => !esEntero(aNumero(v.stock)))) return "El stock de cada tono debe ser 0 o más.";
  return null;
}

function aDatos(b: B): ProductoDatos {
  return {
    nombre: b.nombre.trim(),
    marca: b.marca.trim(),
    category_id: b.category_id || null,
    pitch: b.pitch.trim() || null,
    descripcion: b.descripcion.trim() || null,
    modo_uso: b.modo_uso.trim() || null,
    precio: Number(b.precio),
    precio_antes: aNumero(b.precio_antes),
    imagenes: b.imagenes,
    disponible: b.disponible,
    stock: Number(b.stock),
    destacado: b.destacado,
    nuevo: b.nuevo,
    publicado: b.publicado,
  };
}

function aVariantes(b: B): VarianteDatos[] {
  return b.variantes.map((v) => ({
    id: v.id,
    nombre: v.nombre.trim(),
    color_hex: v.color_hex || null,
    stock: Number(v.stock),
    imagen: v.imagen,
  }));
}

export default function ProductoForm({ id }: { id: string | null }) {
  const router = useRouter();
  const [b, setB] = useState<B>(VACIO);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [idsAntes, setIdsAntes] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "error" | "ok"; texto: string } | null>(null);

  const cargar = useCallback(async () => {
    try {
      const [cats, prod] = await Promise.all([listarCategorias(), id ? obtenerProducto(id) : null]);
      setCategorias(cats);
      if (prod) {
        setB(aBorrador(prod));
        setIdsAntes((prod.variants ?? []).map((v) => v.id));
      }
    } catch (e) {
      setMsg({ tipo: "error", texto: mensajeError(e) });
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const set = (cambios: Partial<B>) => setB((prev) => ({ ...prev, ...cambios }));
  const setVar = (i: number, cambios: Partial<VarB>) =>
    setB((prev) => ({ ...prev, variantes: prev.variantes.map((v, j) => (j === i ? { ...v, ...cambios } : v)) }));

  async function cambiarFotos(nuevas: string[]) {
    if (!id) return;
    await actualizar("products", id, { imagenes: nuevas });
    set({ imagenes: nuevas });
  }

  async function fotoVariante(i: number, archivo: File) {
    setSubiendo(true);
    setMsg(null);
    try {
      const url = await subirArchivo(await comprimirAWebP(archivo), "tonos");
      setVar(i, { imagen: url });
    } catch (e) {
      setMsg({ tipo: "error", texto: mensajeError(e) });
    } finally {
      setSubiendo(false);
    }
  }

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const error = validar(b);
    if (error) {
      setMsg({ tipo: "error", texto: error });
      return;
    }
    setGuardando(true);
    setMsg(null);
    try {
      const nuevoId = await guardarProducto(id, aDatos(b), aVariantes(b), idsAntes);
      if (!id) {
        router.replace(`/admin/productos/${nuevoId}`);
        return;
      }
      await cargar();
      setMsg({ tipo: "ok", texto: "Cambios guardados." });
    } catch (err) {
      setMsg({ tipo: "error", texto: mensajeError(err) });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!id) return;
    if (!confirm(`¿Eliminar "${b.nombre}"? Ya no aparecerá en la tienda. No se puede deshacer.`)) return;
    try {
      await eliminarProducto(id);
      router.replace("/admin/productos");
    } catch (err) {
      setMsg({ tipo: "error", texto: mensajeError(err) });
    }
  }

  if (cargando) return <p className="py-10 text-center">Cargando producto…</p>;

  return (
    <form onSubmit={guardar} className="flex flex-col gap-5 pb-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-tight">{id ? "Editar producto" : "Nuevo producto"}</h1>
        <Link href="/admin/productos" className="min-h-12 shrink-0 content-center text-base font-medium underline">
          Volver
        </Link>
      </div>

      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}

      <Seccion titulo="Datos">
        <Campo label="Nombre">
          <input className={inputCls} value={b.nombre} onChange={(e) => set({ nombre: e.target.value })} />
        </Campo>
        <Campo label="Marca">
          <input className={inputCls} value={b.marca} onChange={(e) => set({ marca: e.target.value })} />
        </Campo>
        <Campo label="Categoría">
          <select className={inputCls} value={b.category_id} onChange={(e) => set({ category_id: e.target.value })}>
            <option value="">Sin categoría</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo label="Frase corta" ayuda="Una línea que aparece debajo del nombre.">
          <input className={inputCls} value={b.pitch} onChange={(e) => set({ pitch: e.target.value })} />
        </Campo>
        <Campo label="Descripción">
          <textarea
            rows={4}
            className={`${inputCls} h-auto py-3`}
            value={b.descripcion}
            onChange={(e) => set({ descripcion: e.target.value })}
          />
        </Campo>
        <Campo label="Cómo se usa">
          <textarea
            rows={3}
            className={`${inputCls} h-auto py-3`}
            value={b.modo_uso}
            onChange={(e) => set({ modo_uso: e.target.value })}
          />
        </Campo>
      </Seccion>

      <Seccion titulo="Precio y stock">
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Precio (pesos)">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              className={inputCls}
              value={b.precio}
              onChange={(e) => set({ precio: e.target.value })}
            />
          </Campo>
          <Campo label="Precio antes" ayuda="Se muestra tachado. Opcional.">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              className={inputCls}
              value={b.precio_antes}
              onChange={(e) => set({ precio_antes: e.target.value })}
            />
          </Campo>
        </div>
        <Campo label="Stock (unidades)">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            className={inputCls}
            value={b.stock}
            onChange={(e) => set({ stock: e.target.value })}
          />
        </Campo>
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">Estado</span>
          <Interruptor
            checked={b.disponible}
            onChange={(v) => set({ disponible: v })}
            etiquetaOn="Disponible"
            etiquetaOff="Agotado"
          />
        </div>
      </Seccion>

      <Seccion titulo="Mostrar en la tienda">
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">Visible en la tienda</span>
          <Interruptor checked={b.publicado} onChange={(v) => set({ publicado: v })} etiquetaOn="Sí" etiquetaOff="Oculto" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">Destacado</span>
          <Interruptor checked={b.destacado} onChange={(v) => set({ destacado: v })} etiquetaOn="Sí" etiquetaOff="No" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">Nuevo</span>
          <Interruptor checked={b.nuevo} onChange={(v) => set({ nuevo: v })} etiquetaOn="Sí" etiquetaOff="No" />
        </div>
      </Seccion>

      <Seccion titulo="Fotos">
        <FotosEditor fotos={b.imagenes} onCambio={cambiarFotos} bloqueado={!id} />
      </Seccion>

      <Seccion titulo="Tonos o variantes">
        <p className="text-sm text-vino/80">Por ejemplo, los colores de una sombra o los aromas de un perfume.</p>
        <ul className="flex flex-col gap-3">
          {b.variantes.map((v, i) => (
            <li key={v.id ?? `nuevo-${i}`} className="flex flex-col gap-3 rounded-xl border border-malva/40 bg-white p-3">
              <Campo label="Nombre del tono">
                <input
                  className={inputCls}
                  value={v.nombre}
                  placeholder="Ej. Mahogany"
                  onChange={(e) => setVar(i, { nombre: e.target.value })}
                />
              </Campo>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium">Color</span>
                {v.color_hex ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="color"
                      value={v.color_hex}
                      onChange={(e) => setVar(i, { color_hex: e.target.value })}
                      aria-label="Color del tono"
                      className="h-12 w-16 cursor-pointer rounded-xl border border-malva/50 bg-white p-1"
                    />
                    <Boton variante="peligro" onClick={() => setVar(i, { color_hex: "" })}>
                      Quitar color
                    </Boton>
                  </div>
                ) : (
                  <Boton variante="secundario" className="self-start" onClick={() => setVar(i, { color_hex: "#F4ACB6" })}>
                    Agregar color
                  </Boton>
                )}
              </div>
              <Campo label="Stock del tono">
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  className={inputCls}
                  value={v.stock}
                  onChange={(e) => setVar(i, { stock: e.target.value })}
                />
              </Campo>
              <div className="flex items-center gap-3">
                {v.imagen ? (
                  <img src={v.imagen} alt="" className="h-16 w-16 rounded-lg bg-fondo object-cover" />
                ) : (
                  <div className="h-16 w-16 rounded-lg bg-fondo" />
                )}
                <label
                  className={`inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-vino px-4 text-sm font-medium ${
                    subiendo ? "opacity-50" : ""
                  }`}
                >
                  {subiendo ? "Subiendo…" : v.imagen ? "Cambiar foto" : "Subir foto"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={subiendo}
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) fotoVariante(i, f);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <Boton variante="peligro" onClick={() => set({ variantes: b.variantes.filter((_, j) => j !== i) })}>
                Quitar tono
              </Boton>
            </li>
          ))}
        </ul>
        <Boton variante="secundario" onClick={() => set({ variantes: [...b.variantes, { nombre: "", color_hex: "", stock: "0", imagen: null }] })}>
          + Agregar tono
        </Boton>
      </Seccion>

      <button
        type="submit"
        disabled={guardando}
        className="min-h-14 rounded-full bg-vino px-5 py-3 text-lg font-medium text-fondo disabled:opacity-50"
      >
        {guardando ? "Guardando…" : "Guardar cambios"}
      </button>

      {id && (
        <Boton variante="peligro" onClick={borrar} className="w-full">
          Eliminar producto
        </Boton>
      )}
    </form>
  );
}
