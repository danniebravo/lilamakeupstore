"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Showcase, Tema } from "@/lib/types";
import { eliminarCajita, guardarCajita, listarProductos, obtenerCajita, subirArchivo, type CajitaDatos, type ProductoFila } from "@/lib/admin/db";
import { cargarImagen } from "@/lib/admin/fotos";
import { TEMAS, contrasteTema, temaCumple } from "@/lib/admin/temas";
import { detectSheetBboxes } from "@/lib/sheet-bbox";
import { Aviso, Boton, Campo, Seccion, inputCls, mensajeError } from "@/components/admin/ui";

type Incluye = { nombre: string; tono: string; itemIndex: number };
type B = {
  nombre: string;
  palabra: string;
  subtitulo: string;
  descripcion: string;
  precio: string;
  stock: string;
  tema: Tema;
  hoja_url: string | null;
  bboxes: Showcase["bboxes"];
  incluye: Incluye[];
  product_id: string;
  orden: string;
  activo: boolean;
};

const VACIO: B = {
  nombre: "",
  palabra: "",
  subtitulo: "",
  descripcion: "",
  precio: "",
  stock: "0",
  tema: "rosa",
  hoja_url: null,
  bboxes: null,
  incluye: [],
  product_id: "",
  orden: "0",
  activo: true,
};

// Las 4 celdas de la hoja 2x2, en el orden que usa el hero (índice de item 0-3).
const CELDAS = ["Cajita (arriba a la izquierda)", "Arriba a la derecha", "Abajo a la izquierda", "Abajo a la derecha"];

function aBorrador(c: Showcase): B {
  return {
    nombre: c.nombre,
    palabra: c.palabra,
    subtitulo: c.subtitulo ?? "",
    descripcion: c.descripcion ?? "",
    precio: c.precio == null ? "" : String(c.precio),
    stock: String(c.stock),
    tema: c.tema,
    hoja_url: c.hoja_url,
    bboxes: c.bboxes,
    incluye: c.incluye.map((i) => ({ nombre: i.nombre, tono: i.tono ?? "", itemIndex: i.itemIndex })),
    product_id: c.product_id ?? "",
    orden: String(c.orden),
    activo: c.activo,
  };
}

const esEntero = (s: string, min: number) => s.trim() !== "" && Number.isInteger(Number(s)) && Number(s) >= min;

function validar(b: B): string | null {
  if (!b.nombre.trim()) return "Escribe el nombre de la cajita.";
  if (!b.palabra.trim()) return "Escribe la palabra grande (una sola, corta, ej. Glow).";
  if (b.precio.trim() !== "" && !esEntero(b.precio, 0)) return "El precio debe ser un número entero en pesos.";
  if (!esEntero(b.stock, 0)) return "El stock debe ser un número entero (0 o más).";
  if (!esEntero(b.orden, 0)) return "El orden debe ser un número entero (0 o más).";
  if (!temaCumple(b.tema)) return "Ese tema no cumple el contraste mínimo. Elige otro.";
  if (b.incluye.some((i) => !i.nombre.trim())) return "Cada producto de 'Incluye' necesita un nombre.";
  return null;
}

function aDatos(b: B): CajitaDatos {
  return {
    nombre: b.nombre.trim(),
    palabra: b.palabra.trim(),
    subtitulo: b.subtitulo.trim() || null,
    descripcion: b.descripcion.trim() || null,
    precio: b.precio.trim() === "" ? null : Number(b.precio),
    stock: Number(b.stock),
    tema: b.tema,
    hoja_url: b.hoja_url,
    bboxes: b.bboxes,
    incluye: b.incluye.map((i) => ({ nombre: i.nombre.trim(), tono: i.tono.trim() || undefined, itemIndex: i.itemIndex })),
    product_id: b.product_id || null,
    orden: Number(b.orden),
    activo: b.activo,
  };
}

export default function CajitaForm({ id }: { id: string | null }) {
  const router = useRouter();
  const [b, setB] = useState<B>(VACIO);
  const [productos, setProductos] = useState<ProductoFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoHoja, setSubiendoHoja] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "error" | "ok"; texto: string } | null>(null);

  const cargar = useCallback(async () => {
    try {
      const [prods, caj] = await Promise.all([listarProductos(), id ? obtenerCajita(id) : null]);
      setProductos(prods);
      if (caj) setB(aBorrador(caj));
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
  const setItem = (i: number, cambios: Partial<Incluye>) =>
    setB((prev) => ({ ...prev, incluye: prev.incluye.map((it, j) => (j === i ? { ...it, ...cambios } : it)) }));

  // La hoja se sube tal cual (sin recomprimir para no perder el alfa) y de ella salen las 4 celdas.
  async function subirHoja(archivo: File) {
    if (!/^image\/(png|webp)$/.test(archivo.type)) {
      setMsg({ tipo: "error", texto: "La hoja debe ser PNG o WebP, con fondo transparente." });
      return;
    }
    setSubiendoHoja(true);
    setMsg(null);
    try {
      const img = await cargarImagen(archivo);
      const bboxes = detectSheetBboxes(img);
      const url = await subirArchivo(archivo, "cajitas");
      set({ hoja_url: url, bboxes });
    } catch (e) {
      setMsg({ tipo: "error", texto: mensajeError(e) });
    } finally {
      setSubiendoHoja(false);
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
      const nuevoId = await guardarCajita(id, aDatos(b));
      if (!id) {
        router.replace(`/admin/cajitas/${nuevoId}`);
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
    if (!confirm(`¿Eliminar la cajita "${b.nombre}"? No se puede deshacer.`)) return;
    try {
      await eliminarCajita(id);
      router.replace("/admin/cajitas");
    } catch (err) {
      setMsg({ tipo: "error", texto: mensajeError(err) });
    }
  }

  if (cargando) return <p className="py-10 text-center">Cargando cajita…</p>;

  const celdasOk = b.bboxes?.length === 4;

  return (
    <form onSubmit={guardar} className="flex flex-col gap-5 pb-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-tight">{id ? "Editar cajita" : "Nueva cajita"}</h1>
        <Link href="/admin/cajitas" className="min-h-12 shrink-0 content-center text-base font-medium underline">
          Volver
        </Link>
      </div>

      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}

      <Seccion titulo="Datos">
        <Campo label="Nombre de la cajita">
          <input className={inputCls} value={b.nombre} onChange={(e) => set({ nombre: e.target.value })} />
        </Campo>
        <Campo label="Palabra grande" ayuda="Una sola palabra corta que se ve gigante de fondo.">
          <input className={inputCls} value={b.palabra} onChange={(e) => set({ palabra: e.target.value })} />
        </Campo>
        <Campo label="Subtítulo">
          <input className={inputCls} value={b.subtitulo} onChange={(e) => set({ subtitulo: e.target.value })} />
        </Campo>
        <Campo label="Descripción">
          <textarea
            rows={3}
            className={`${inputCls} h-auto py-3`}
            value={b.descripcion}
            onChange={(e) => set({ descripcion: e.target.value })}
          />
        </Campo>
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
          <Campo label="Stock">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              className={inputCls}
              value={b.stock}
              onChange={(e) => set({ stock: e.target.value })}
            />
          </Campo>
        </div>
        <Campo label="Producto de la tienda (opcional)" ayuda="Si la cajita se puede comprar como un producto.">
          <select className={inputCls} value={b.product_id} onChange={(e) => set({ product_id: e.target.value })}>
            <option value="">Ninguno</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Orden" ayuda="Menor número, primero.">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              className={inputCls}
              value={b.orden}
              onChange={(e) => set({ orden: e.target.value })}
            />
          </Campo>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">En la portada</span>
            <Boton variante="secundario" aria-pressed={b.activo} onClick={() => set({ activo: !b.activo })}>
              {b.activo ? "Sí, se muestra" : "No se muestra"}
            </Boton>
          </div>
        </div>
      </Seccion>

      <Seccion titulo="Color">
        <p className="text-sm text-vino/80">Elige uno de los cinco temas. Los que no tienen contraste suficiente no se pueden usar.</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(Object.keys(TEMAS) as Tema[]).map((t) => {
            const ok = temaCumple(t);
            const seleccionado = b.tema === t;
            return (
              <button
                key={t}
                type="button"
                disabled={!ok}
                aria-pressed={seleccionado}
                onClick={() => set({ tema: t })}
                className={`flex min-h-14 items-center gap-3 rounded-xl border-2 bg-white p-3 text-left disabled:opacity-50 ${
                  seleccionado ? "border-vino" : "border-malva/40"
                }`}
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-vino/20 font-display"
                  style={{ background: TEMAS[t].bg, color: TEMAS[t].ink }}
                >
                  Aa
                </span>
                <span>
                  <span className="block font-medium">{TEMAS[t].nombre}</span>
                  <span className="block text-xs text-vino/70">
                    {ok
                      ? `Contraste ${contrasteTema(t).toFixed(1)}:1`
                      : `No cumple el contraste mínimo (${contrasteTema(t).toFixed(1)}:1)`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Seccion>

      <Seccion titulo="Imagen de la cajita">
        <p className="text-sm text-vino/80">
          La hoja tiene 4 imágenes en cuadrícula 2 × 2: arriba a la izquierda la cajita, y las otras 3 son productos que trae.
          Sube un PNG o WebP con fondo transparente.
        </p>
        {b.hoja_url && (
          <div className="flex items-center gap-3">
            <img src={b.hoja_url} alt="Hoja de la cajita" className="h-28 w-28 rounded-xl bg-white object-contain" />
            <span className="text-sm">{celdasOk ? "4 imágenes detectadas." : ""}</span>
          </div>
        )}
        {b.hoja_url && !celdasOk && (
          <Aviso tipo="error">No se detectaron las 4 imágenes de la hoja. Revisa que sea una cuadrícula 2 × 2 con fondo transparente.</Aviso>
        )}
        <label
          className={`inline-flex min-h-12 cursor-pointer items-center self-start rounded-full border-2 border-vino px-5 font-medium ${
            subiendoHoja ? "opacity-50" : ""
          }`}
        >
          {subiendoHoja ? "Subiendo…" : b.hoja_url ? "Cambiar hoja" : "Subir hoja"}
          <input
            type="file"
            accept="image/png,image/webp"
            disabled={subiendoHoja}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) subirHoja(f);
              e.target.value = "";
            }}
          />
        </label>
      </Seccion>

      <Seccion titulo="Incluye">
        <p className="text-sm text-vino/80">Lo que trae la cajita. Elige qué imagen de la hoja corresponde a cada uno.</p>
        <ul className="flex flex-col gap-3">
          {b.incluye.map((it, i) => (
            <li key={i} className="flex flex-col gap-3 rounded-xl border border-malva/40 bg-white p-3">
              <Campo label="Nombre">
                <input
                  className={inputCls}
                  value={it.nombre}
                  placeholder="Ej. Labial Mahogany"
                  onChange={(e) => setItem(i, { nombre: e.target.value })}
                />
              </Campo>
              <Campo label="Tono (opcional)">
                <input className={inputCls} value={it.tono} onChange={(e) => setItem(i, { tono: e.target.value })} />
              </Campo>
              <Campo label="Imagen de la hoja">
                <select
                  className={inputCls}
                  value={it.itemIndex}
                  onChange={(e) => setItem(i, { itemIndex: Number(e.target.value) })}
                >
                  {CELDAS.map((texto, k) => (
                    <option key={k} value={k}>
                      {k + 1}. {texto}
                    </option>
                  ))}
                </select>
              </Campo>
              <Boton variante="peligro" onClick={() => set({ incluye: b.incluye.filter((_, j) => j !== i) })}>
                Quitar de la cajita
              </Boton>
            </li>
          ))}
        </ul>
        <Boton variante="secundario" onClick={() => set({ incluye: [...b.incluye, { nombre: "", tono: "", itemIndex: 0 }] })}>
          + Agregar producto a la cajita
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
          Eliminar cajita
        </Boton>
      )}
    </form>
  );
}
