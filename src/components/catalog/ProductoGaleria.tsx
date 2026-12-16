"use client";

import { useState } from "react";
import ProductImage from "./ProductImage";

export default function ProductoGaleria({ nombre, imagenes }: { nombre: string; imagenes: string[] }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden">
        <ProductImage src={imagenes[i]} alt={nombre} />
      </div>
      {imagenes.length > 1 && (
        <ul className="mt-3 flex gap-2">
          {imagenes.map((src, k) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`Ver foto ${k + 1}`}
                aria-pressed={k === i}
                onClick={() => setI(k)}
                className={`block h-16 w-16 overflow-hidden border-2 ${k === i ? "border-vino" : "border-transparent"}`}
              >
                <ProductImage src={src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
