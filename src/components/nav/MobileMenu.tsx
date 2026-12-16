"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ProductImage from "@/components/catalog/ProductImage";
import type { BestItem } from "@/lib/data";
import { cop, type Category } from "@/lib/types";

type Vista = "raiz" | "categorias" | "best";

const FOCUSABLE = 'button:not(:disabled), a[href], input, [tabindex]:not([tabindex="-1"])';
// los paneles no activos llevan inert: se descartan de la trampa de foco
const enlazables = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.closest("[inert]"));

// Móvil: panel a pantalla completa con subpaneles que se deslizan y chips de acceso rápido.
export default function MobileMenu({ categories, best }: { categories: Category[]; best: BestItem[] }) {
  const [open, setOpen] = useState(false);
  const [vista, setVista] = useState<Vista>("raiz");
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  const cerrar = () => {
    setOpen(false);
    setVista("raiz");
    trigger.current?.focus();
  };

  // al abrir y al cambiar de subpanel, el foco va al primer elemento del panel visible
  useEffect(() => {
    const pane = dialog.current?.querySelector<HTMLElement>(`[data-pane="${vista}"]`);
    if (open && pane) enlazables(pane)[0]?.focus();
  }, [open, vista]);

  // Escape cierra y Tab/Shift+Tab no salen del diálogo
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setVista("raiz");
        trigger.current?.focus();
        return;
      }
      const el = dialog.current;
      if (e.key !== "Tab" || !el) return;
      const items = enlazables(el);
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const pane = (v: Vista) => ({
    transform: vista === v ? "translateX(0)" : v === "raiz" ? "translateX(-100%)" : "translateX(100%)",
  });
  const item = "label flex h-12 w-full items-center justify-between border-b border-vino/15 text-left";

  return (
    <>
      <button ref={trigger} type="button" aria-expanded={open} aria-controls="menu-movil" onClick={() => setOpen(true)} className="label flex h-11 items-center px-1 md:hidden">
        Menú
      </button>

      {open && (
        <div ref={dialog} id="menu-movil" role="dialog" aria-modal="true" aria-label="Menú" className="fixed inset-0 z-50 overflow-hidden bg-fondo text-vino">
          <div className="flex h-14 items-center justify-between px-5">
            <span className="label">Menú</span>
            <button type="button" onClick={cerrar} className="label h-11 px-2 link-grow">
              Cerrar
            </button>
          </div>

          <div className="relative h-[calc(100%-3.5rem)] overflow-hidden">
            {/* raíz */}
            <div data-pane="raiz" style={pane("raiz")} inert={vista !== "raiz"} className="absolute inset-0 overflow-y-auto px-5 pb-10 transition-transform duration-300">
              <ul className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/categoria/${c.slug}`} onClick={cerrar} className="label inline-flex h-11 items-center border border-vino/60 px-4">
                      {c.nombre}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/cajitas" onClick={cerrar} className="label inline-flex h-11 items-center border border-vino/60 px-4">
                    Cajitas
                  </Link>
                </li>
              </ul>
              <div className="mt-6">
                <button type="button" onClick={() => setVista("categorias")} className={item}>
                  Categorías <span aria-hidden="true">›</span>
                </button>
                <button type="button" onClick={() => setVista("best")} className={item}>
                  Más vendidos <span aria-hidden="true">›</span>
                </button>
                <Link href="/nosotros" onClick={cerrar} className={item}>
                  Nosotros
                </Link>
              </div>
            </div>

            {/* categorías */}
            <div data-pane="categorias" style={pane("categorias")} inert={vista !== "categorias"} className="absolute inset-0 overflow-y-auto px-5 pb-10 transition-transform duration-300">
              <button type="button" onClick={() => setVista("raiz")} className="label h-11 link-grow">
                ‹ Menú
              </button>
              <ul className="mt-2">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/categoria/${c.slug}`} onClick={cerrar} className={item}>
                      {c.nombre} <span aria-hidden="true">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* más vendidos */}
            <div data-pane="best" style={pane("best")} inert={vista !== "best"} className="absolute inset-0 overflow-y-auto px-5 pb-10 transition-transform duration-300">
              <button type="button" onClick={() => setVista("raiz")} className="label h-11 link-grow">
                ‹ Menú
              </button>
              <ul className="mt-2 grid grid-cols-2 gap-4">
                {best.map((p) => (
                  <li key={p.id}>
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
      )}
    </>
  );
}
