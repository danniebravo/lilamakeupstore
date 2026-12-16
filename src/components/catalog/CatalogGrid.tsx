"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { waLink } from "@/lib/whatsapp";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

type Orden = "relevancia" | "precio-asc" | "precio-desc" | "nombre";
const RANGOS = {
  bajo: { label: "Hasta $30.000", test: (p: number) => p <= 30000 },
  medio: { label: "$30.000 – $50.000", test: (p: number) => p > 30000 && p <= 50000 },
  alto: { label: "Más de $50.000", test: (p: number) => p > 50000 },
} as const;

const select = "mt-1 block h-11 w-full rounded-sm border border-vino/60 bg-fondo px-3 text-sm";

export default function CatalogGrid({ products, whatsapp }: { products: Product[]; whatsapp: string }) {
  const [marca, setMarca] = useState("");
  const [rango, setRango] = useState<keyof typeof RANGOS | "">("");
  const [soloDisp, setSoloDisp] = useState(false);
  const [tono, setTono] = useState("");
  const [orden, setOrden] = useState<Orden>("relevancia");
  const [abierto, setAbierto] = useState(false);

  // "Por confirmar" es el placeholder de la semilla: el producto sigue listado, la marca no se ofrece como filtro
  const marcas = useMemo(() => [...new Set(products.map((p) => p.marca))].filter((m) => m !== "Por confirmar").sort(), [products]);
  const tonos = useMemo(
    () => [...new Set(products.flatMap((p) => p.variants?.map((v) => v.nombre) ?? []))].sort(),
    [products],
  );
  const activos = [marca, rango, soloDisp, tono].filter(Boolean).length;

  const lista = useMemo(() => {
    const out = products.filter(
      (p) =>
        (!marca || p.marca === marca) &&
        (!rango || RANGOS[rango].test(p.precio)) &&
        (!soloDisp || (p.disponible && p.stock > 0)) &&
        (!tono || p.variants?.some((v) => v.nombre === tono)),
    );
    if (orden === "precio-asc") out.sort((a, b) => a.precio - b.precio);
    if (orden === "precio-desc") out.sort((a, b) => b.precio - a.precio);
    if (orden === "nombre") out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return out;
  }, [products, marca, rango, soloDisp, tono, orden]);

  const limpiar = () => {
    setMarca("");
    setRango("");
    setSoloDisp(false);
    setTono("");
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p role="status" className="text-sm">{lista.length} {lista.length === 1 ? "producto" : "productos"}</p>
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls="filtros"
          onClick={() => setAbierto((v) => !v)}
          className="label h-11 border border-vino px-4 link-grow"
        >
          Filtrar y ordenar ({activos})
        </button>
      </div>

      {abierto && (
        <div id="filtros" className="mt-4 grid gap-4 border border-vino/20 bg-fondo p-5 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-sm">
            Marca
            <select value={marca} onChange={(e) => setMarca(e.target.value)} className={select}>
              <option value="">Todas</option>
              {marcas.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Precio
            <select value={rango} onChange={(e) => setRango(e.target.value as keyof typeof RANGOS | "")} className={select}>
              <option value="">Cualquiera</option>
              {Object.entries(RANGOS).map(([k, r]) => (
                <option key={k} value={k}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Tono
            <select value={tono} onChange={(e) => setTono(e.target.value)} className={select}>
              <option value="">Todos</option>
              {tonos.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Ordenar
            <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} className={select}>
              <option value="relevancia">Destacados</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
              <option value="nombre">Nombre A–Z</option>
            </select>
          </label>
          <label className="flex h-11 items-center gap-3 text-sm sm:self-end">
            <input type="checkbox" checked={soloDisp} onChange={(e) => setSoloDisp(e.target.checked)} className="h-5 w-5 accent-vino" />
            Solo disponibles
          </label>
        </div>
      )}

      {lista.length > 0 ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {lista.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-12 text-center">
          <p className="font-display text-2xl">No encontramos productos con estos filtros.</p>
          <button type="button" onClick={limpiar} className="label mt-4 h-11 px-4 link-grow">
            Quitar filtros
          </button>
          <p className="mt-6 text-sm">
            ¿Buscas algo puntual? <Link href={waLink(whatsapp, "Hola LILA, busco un producto y no lo encuentro en la tienda.")} className="link-grow">Pregúntanos por WhatsApp</Link>.
          </p>
        </div>
      )}
    </div>
  );
}
