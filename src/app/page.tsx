import HomeHero from "@/components/hero/HomeHero";
import { DEMO_ITEMS } from "@/components/hero/demo-items";
import type { HeroItem } from "@/components/hero/hero-data";
import { getSettings, getShowcase } from "@/lib/data";

export default async function Home() {
  const [showcase, settings] = await Promise.all([getShowcase(), getSettings()]);

  const real: HeroItem[] = showcase.flatMap((s) =>
    s.hoja_url && s.bboxes?.length === 4 && s.precio != null
      ? [{
          id: s.id,
          nombre: s.nombre,
          palabra: s.palabra,
          subtitulo: s.subtitulo ?? "Edición navidad",
          precio: s.precio,
          stock: s.stock,
          descripcion: s.descripcion ?? "",
          tema: s.tema,
          hojaUrl: s.hoja_url,
          bboxes: s.bboxes as HeroItem["bboxes"],
          incluye: s.incluye.map((i) => ({ ...i, tono: i.tono ?? "" })) as HeroItem["incluye"],
        }]
      : [],
  );
  // La demo trae precios inventados: solo en desarrollo.
  const items = real.length ? real : process.env.NODE_ENV !== "production" ? DEMO_ITEMS : [];

  return items.length ? (
    <HomeHero items={items} whatsapp={settings.whatsapp} />
  ) : (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-12">
      <p className="label">Edición navidad</p>
      <h1 className="mt-4 font-display text-5xl md:text-7xl">Cajitas muy pronto</h1>
      <a className="label link-grow mt-8 inline-flex min-h-11 items-center" href={`https://wa.me/${settings.whatsapp}`}>
        Pregúntanos por WhatsApp
      </a>
    </section>
  );
}
