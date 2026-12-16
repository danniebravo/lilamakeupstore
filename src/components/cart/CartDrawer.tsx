"use client";

import { useEffect, useRef, useState } from "react";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
import { cop } from "@/lib/types";
import { useCart } from "./CartProvider";

const FOCUSABLE = 'button:not(:disabled), a[href], input, [tabindex]:not([tabindex="-1"])';

export default function CartDrawer({ whatsapp }: { whatsapp: string }) {
  const { lines, total, open, closeBag, setQty, remove } = useCart();
  const [nombre, setNombre] = useState("");
  const [zona, setZona] = useState("");
  const panel = useRef<HTMLElement>(null);

  // con la bolsa abierta, el resto de la página queda inerte (no se enfoca ni se lee)
  useEffect(() => {
    if (!open) return;
    const fondo = [...document.querySelectorAll("header, main, footer")];
    fondo.forEach((e) => e.setAttribute("inert", ""));
    return () => fondo.forEach((e) => e.removeAttribute("inert"));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = panel.current;
    el?.querySelector<HTMLElement>("button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeBag();
      if (e.key !== "Tab" || !el) return;
      // focus trap simple: Tab y Shift+Tab no salen del panel
      const items = el.querySelectorAll<HTMLElement>(FOCUSABLE);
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
    return () => {
      document.removeEventListener("keydown", onKey);
      document.getElementById("bag-button")?.focus();
    };
  }, [open, closeBag]);

  if (!open) return null;

  const href = waLink(whatsapp, buildOrderMessage(lines, { nombre, zona }));

  return (
    <div className="fixed inset-0 z-50 bg-vino/40" onClick={closeBag}>
      <aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bolsa-titulo"
        onClick={(e) => e.stopPropagation()}
        className="drawer-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-fondo text-vino shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-vino/15 px-5 py-4">
          <h2 id="bolsa-titulo" className="label text-sm">
            Tu bolsa
          </h2>
          <button type="button" onClick={closeBag} className="label h-11 px-2 link-grow">
            Cerrar
          </button>
        </div>

        <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {lines.length === 0 && <li className="text-sm opacity-80">Tu bolsa está vacía. Agrega tus favoritos desde el catálogo.</li>}
          {lines.map((l) => (
            <li key={l.key} className="flex gap-3 border-b border-vino/10 pb-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight">{l.nombre}</p>
                {l.tono && <p className="text-xs opacity-80">Tono {l.tono}</p>}
                <p className="mt-1 text-sm">{cop(l.precio * l.qty)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`Quitar uno de ${l.nombre}`} disabled={l.qty <= 1} onClick={() => setQty(l.key, l.qty - 1)} className="h-11 w-11 rounded-full border border-vino/60 disabled:opacity-40">
                  −
                </button>
                <span className="w-6 text-center text-sm" aria-live="polite">{l.qty}</span>
                <button type="button" aria-label={`Agregar uno de ${l.nombre}`} onClick={() => setQty(l.key, l.qty + 1)} className="h-11 w-11 rounded-full border border-vino/60">
                  +
                </button>
              </div>
              <button type="button" onClick={() => remove(l.key)} className="label h-11 self-start px-1 text-[0.625rem] link-grow">
                Quitar
              </button>
            </li>
          ))}
        </ul>

        <div className="space-y-4 border-t border-vino/15 px-5 py-4">
          <div className="flex items-baseline justify-between">
            <span className="label text-sm">Total</span>
            <span className="font-display text-2xl">{cop(total)}</span>
          </div>
          <label className="block text-sm">
            Nombre
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" className="mt-1 block h-11 w-full rounded-sm border border-vino/60 bg-white/60 px-3" />
          </label>
          <label className="block text-sm">
            Barrio o ciudad
            <input value={zona} onChange={(e) => setZona(e.target.value)} autoComplete="address-level2" className="mt-1 block h-11 w-full rounded-sm border border-vino/60 bg-white/60 px-3" />
          </label>
          {lines.length > 0 ? (
            <a href={href} target="_blank" rel="noreferrer" className="label flex h-12 items-center justify-center bg-vino text-fondo">
              Enviar pedido por WhatsApp
            </a>
          ) : (
            <span aria-disabled="true" className="label flex h-12 items-center justify-center bg-vino/30 text-fondo">
              Enviar pedido por WhatsApp
            </span>
          )}
        </div>
      </aside>
    </div>
  );
}
