"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { agotado, type Product } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export default function ProductoCompra({ product: p, whatsapp, url }: { product: Product; whatsapp: string; url: string }) {
  const { add, openBag } = useCart();
  const tonos = p.variants ?? [];
  const [tonoId, setTonoId] = useState("");
  const [qty, setQty] = useState(1);
  const [aviso, setAviso] = useState("");
  const tono = tonos.find((v) => v.id === tonoId);
  const sufijo = tono ? ` (tono ${tono.nombre})` : "";
  const sinStock = agotado(p);
  const falta = tonos.length > 0 && !tono;
  // tope de cantidad: el stock del tono elegido (o del producto si no tiene tonos)
  const tope = tono ? tono.stock : p.stock;
  const cant = Math.min(qty, Math.max(tope, 1));
  const sinTope = !falta && tope <= 0;

  const agregar = () => {
    add({ id: p.id, slug: p.slug, nombre: p.nombre, precio: p.precio, tono: tono?.nombre }, cant);
    setAviso(`Agregado: ${cant} × ${p.nombre}${sufijo}`);
  };

  return (
    <div className="mt-8 space-y-6">
      {tonos.length > 0 && (
        <fieldset>
          <legend className="label text-xs">Tono{tono ? `: ${tono.nombre}` : ""}</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {tonos.map((v) => {
              const pressed = v.id === tonoId;
              const base = `flex items-center justify-center border text-sm disabled:opacity-35 ${pressed ? "ring-2 ring-vino ring-offset-2 ring-offset-fondo" : "border-vino/60"}`;
              return v.color_hex ? (
                <button
                  key={v.id}
                  type="button"
                  aria-label={v.nombre}
                  aria-pressed={pressed}
                  title={v.nombre}
                  disabled={v.stock <= 0}
                  onClick={() => setTonoId(v.id)}
                  style={{ backgroundColor: v.color_hex }}
                  className={`${base} h-11 w-11 rounded-full`}
                />
              ) : (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={pressed}
                  disabled={v.stock <= 0}
                  onClick={() => setTonoId(v.id)}
                  className={`${base} min-h-11 min-w-11 rounded-full px-4 text-left`}
                >
                  {v.nombre}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sinStock ? (
        <div className="space-y-3">
          <p className="label">Agotado por ahora</p>
          <a
            href={waLink(whatsapp, `Hola LILA, avísame cuando vuelva ${p.nombre}${sufijo}: ${url}`)}
            target="_blank"
            rel="noreferrer"
            className="label flex h-12 items-center justify-center border border-vino"
          >
            Avísame por WhatsApp
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex gap-3">
            <div className="flex h-11 items-center border border-vino/60">
              <button type="button" aria-label="Quitar uno" disabled={cant <= 1} onClick={() => setQty(cant - 1)} className="h-11 w-11 disabled:opacity-35">
                −
              </button>
              <span className="w-8 text-center" aria-live="polite">{cant}</span>
              <button type="button" aria-label="Agregar uno" disabled={cant >= tope} onClick={() => setQty(cant + 1)} className="h-11 w-11 disabled:opacity-35">
                +
              </button>
            </div>
            <button
              type="button"
              disabled={falta || sinTope}
              onClick={agregar}
              aria-label={`Agregar ${p.nombre}${sufijo} a la bolsa`}
              className="roll flex-1 bg-vino text-fondo disabled:opacity-40"
            >
              <span className="label text-[0.75rem]" data-text="Agregar a la bolsa">Agregar a la bolsa</span>
            </button>
          </div>
          {falta && <p className="text-xs">Elige un tono para agregarlo a la bolsa.</p>}
          {sinTope && <p className="text-xs">Sin stock en este tono por ahora.</p>}
          {aviso && (
            <p role="status" className="flex flex-wrap items-center gap-3 text-sm">
              {aviso}
              <button type="button" onClick={openBag} className="label h-11 link-grow">
                Ver bolsa
              </button>
            </p>
          )}
        </div>
      )}

      <a
        href={waLink(whatsapp, `Hola LILA, tengo una pregunta sobre ${p.nombre}${sufijo}: ${url}`)}
        target="_blank"
        rel="noreferrer"
        className="label inline-flex h-11 items-center link-grow"
      >
        Pregunta por WhatsApp
      </a>
    </div>
  );
}
