"use client";

import { useCart } from "@/components/cart/CartProvider";
import { waLink } from "@/lib/whatsapp";

// Se oculta con la bolsa abierta para no tapar su botón de pedido. El padding del footer evita que tape su texto.
export default function WhatsAppFab({ whatsapp }: { whatsapp: string }) {
  const { open } = useCart();
  if (open) return null;
  return (
    <a
      href={waLink(whatsapp, "Hola LILA, tengo una pregunta.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed right-4 bottom-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-vino text-fondo shadow-lg md:right-8 md:bottom-8"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-none stroke-current" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M4 5h16v11H9l-5 4z" />
      </svg>
    </a>
  );
}
