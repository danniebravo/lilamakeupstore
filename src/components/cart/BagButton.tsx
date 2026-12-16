"use client";

import { useEffect, useRef } from "react";
import { useCart } from "./CartProvider";

export default function BagButton() {
  const { count, openBag } = useCart();
  const badge = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pop = () => {
      // con movimiento reducido no hay animación; el contador se actualiza igual
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // rAF: el evento llega antes de que React pinte el badge; el pop corre cuando ya existe
      requestAnimationFrame(() =>
        badge.current?.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }],
          { duration: 350, easing: "ease-out" },
        ),
      );
    };
    window.addEventListener("lila:bag-added", pop);
    return () => window.removeEventListener("lila:bag-added", pop);
  }, []);

  return (
    <button
      id="bag-button"
      type="button"
      onClick={openBag}
      aria-label={`Abrir bolsa, ${count} ${count === 1 ? "producto" : "productos"}`}
      className="label link-grow relative flex h-11 items-center gap-2 px-1"
    >
      Bolsa
      {/* el contenedor siempre existe para el pop; el badge solo se renderiza con productos */}
      <span ref={badge} aria-hidden="true" className="inline-flex">
        {count > 0 && (
          <span className="inline-flex min-w-5 justify-center rounded-full bg-vino px-1.5 text-[0.6875rem] leading-5 text-fondo">{count}</span>
        )}
      </span>
    </button>
  );
}
