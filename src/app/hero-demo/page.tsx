"use client";

import { HeroShowcase } from "@/components/hero/HeroShowcase";
import { DEMO_ITEMS } from "@/components/hero/demo-items";

export default function HeroDemoPage() {
  return (
    <HeroShowcase
      items={DEMO_ITEMS}
      onAgregar={() => {}}
      whatsappHref={(id) =>
        `https://wa.me/573124477123?text=${encodeURIComponent(
          `Hola, avísame cuando vuelva la cajita ${DEMO_ITEMS.find((i) => i.id === id)?.nombre ?? ""}`,
        )}`
      }
    />
  );
}
