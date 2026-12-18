"use client";

import { useCart } from "@/components/cart/CartProvider";
import { HeroShowcase } from "./HeroShowcase";
import type { HeroItem } from "./hero-data";

export default function HomeHero({ items, whatsapp }: { items: HeroItem[]; whatsapp: string }) {
  const { add } = useCart();
  return (
    <HeroShowcase
      items={items}
      onAgregar={(id) => {
        const c = items.find((i) => i.id === id);
        if (c && c.precio != null) add({ id: c.id, slug: "cajitas", nombre: `Cajita ${c.nombre}`, precio: c.precio });
      }}
      whatsappHref={(id) => {
        const c = items.find((i) => i.id === id);
        const texto =
          c && c.stock <= 0
            ? `Hola, avísame cuando vuelva la cajita ${c.nombre}`
            : c && c.precio == null
              ? `Hola, quiero saber el precio de la cajita ${c.nombre}`
              : `Hola, me interesa la cajita ${c?.nombre ?? id}`;
        return `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`;
      }}
    />
  );
}
