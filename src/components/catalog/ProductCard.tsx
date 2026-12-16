"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { agotado, cop, type Product } from "@/lib/types";
import Badges from "./Badges";
import ProductImage from "./ProductImage";

export default function ProductCard({ product: p }: { product: Product }) {
  const { add } = useCart();
  const href = `/producto/${p.slug}`;
  const tonos = p.variants?.length ?? 0;
  const sinStock = agotado(p);
  const segunda = p.imagenes[1];

  return (
    <article className="group flex h-full flex-col">
      <div className="relative">
        <Badges p={p} />
        <Link href={href} aria-label={p.nombre} className={`${segunda ? "card-media" : ""} relative mt-2 block aspect-[4/5] overflow-hidden`}>
          <ProductImage src={p.imagenes[0]} alt={p.nombre} className="card-img-1 absolute inset-0" />
          {segunda && <ProductImage src={segunda} alt="" className="card-img-2 absolute inset-0" />}
        </Link>
      </div>
      <p className="label mt-3 text-[0.625rem] text-vino-2">{p.marca}</p>
      <h3 className="mt-1 font-display text-base leading-snug md:text-lg">{p.nombre}</h3>
      <p className="mt-1 mb-3 text-sm">
        {p.precio_antes && p.precio_antes > p.precio && <s className="mr-2">{cop(p.precio_antes)}</s>}
        <span className="font-medium">{cop(p.precio)}</span>
      </p>
      {tonos > 0 && <p className="mt-1 text-xs">{tonos} tonos · Elegir tono</p>}

      {!sinStock &&
        (tonos > 0 ? (
          <Link href={href} aria-label={`Elegir tono de ${p.nombre}`} className="roll mt-auto w-full bg-vino text-fondo">
            <span className="label text-[0.6875rem]" data-text="Elegir tono">Elegir tono</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => add({ id: p.id, slug: p.slug, nombre: p.nombre, precio: p.precio })}
            aria-label={`Agregar ${p.nombre} a la bolsa`}
            className="roll mt-auto w-full bg-vino text-fondo"
          >
            <span className="label text-[0.6875rem]" data-text="Agregar a la bolsa">Agregar a la bolsa</span>
          </button>
        ))}
    </article>
  );
}
