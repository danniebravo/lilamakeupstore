"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import ProductImage from "@/components/catalog/ProductImage";
import type { BestItem } from "@/lib/data";
import { cop, type Category } from "@/lib/types";

// Desktop (md+). Abre con hover solo con puntero fino; en táctil y teclado el clic alterna.
export default function MegaMenu({ categories, best }: { categories: Category[]; best: BestItem[] }) {
  const [open, setOpen] = useState(false);
  const porHover = useRef(false); // el clic que sigue a un hover-open no debe cerrar el panel
  const trigger = useRef<HTMLButtonElement>(null);
  const item = useRef<HTMLLIElement>(null);
  const carril = useRef<HTMLUListElement>(null);
  const cerrar = () => setOpen(false);

  const mover = (dir: 1 | -1) => {
    const el = carril.current;
    if (!el) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reducido ? "auto" : "smooth" });
  };

  // Escape cierra desde cualquier punto de la página y devuelve el foco al disparador (WCAG 1.4.13)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <li
      ref={item}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && window.matchMedia("(pointer: fine)").matches) {
          porHover.current = true;
          setOpen(true);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse" && porHover.current) {
          porHover.current = false;
          setOpen(false);
        }
      }}
      // focusout: si el foco sale del elemento, se cierra; el foco dentro del panel no cuenta como salida
      onBlur={(e) => {
        if (!item.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="mega-catalogo"
        onClick={() => {
          if (porHover.current) {
            porHover.current = false;
            return;
          }
          setOpen((v) => !v);
        }}
        className="label link-grow flex h-11 items-center"
      >
        Catálogo
      </button>

      <div id="mega-catalogo" inert={!open} className={`absolute inset-x-0 top-full z-40 ${open ? "" : "pointer-events-none"}`}>
        {/* franja invisible que cubre el hueco entre el botón y el panel, para que el hover no se corte */}
        <div className="-mt-4 h-4" />
        <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-screen bg-vino/25 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`} />
        <div className={`relative bg-fondo shadow-lg transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}>
          <div className="mx-auto grid max-w-7xl grid-cols-[1fr_2fr] gap-12 px-12 py-10">
            <div className="min-w-0">
              <p className="label text-[0.625rem] text-vino-2">Categorías</p>
              <ul className="mt-4">
                {categories.map((c, i) => (
                  <li key={c.id} className="mm-item" style={{ "--i": i } as CSSProperties}>
                    <Link href={`/categoria/${c.slug}`} onClick={cerrar} className="link-grow inline-block py-2 font-display text-2xl">
                      {c.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <div className="flex items-center justify-between">
                <p className="label text-[0.625rem] text-vino-2">Más vendidos</p>
                <div className="flex gap-2">
                  <button type="button" aria-label="Ver anteriores" onClick={() => mover(-1)} className="h-11 w-11 rounded-full border border-vino/60">
                    ‹
                  </button>
                  <button type="button" aria-label="Ver siguientes" onClick={() => mover(1)} className="h-11 w-11 rounded-full border border-vino/60">
                    ›
                  </button>
                </div>
              </div>
              <ul ref={carril} className="mt-4 flex snap-x gap-6 overflow-x-auto pb-2">
                {best.map((p, i) => (
                  <li key={p.id} className="mm-item w-44 shrink-0 snap-start" style={{ "--i": categories.length + i } as CSSProperties}>
                    <Link href={`/producto/${p.slug}`} onClick={cerrar} className="block">
                      <div className="aspect-[4/5] overflow-hidden">
                        <ProductImage src={p.imagenes[0]} alt={p.nombre} />
                      </div>
                      <p className="mt-2 text-sm leading-snug">{p.nombre}</p>
                      <p className="text-sm font-medium">{cop(p.precio)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
