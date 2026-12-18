import type { Metadata } from "next";
import { getSettings, getShowcase } from "@/lib/data";
import { cop } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Cajitas de navidad",
  description: "Cajitas navideñas de maquillaje armadas por LILA Makeup Store. Pídelas por WhatsApp.",
};

export default async function CajitasPage() {
  const [items, settings] = await Promise.all([getShowcase(), getSettings()]);

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-12 md:py-24">
      <p className="label">Temporada navideña</p>
      <h1 className="mt-4 font-display text-5xl md:text-7xl">Cajitas de navidad</h1>

      {items.length === 0 ? (
        <div className="mt-10 max-w-lg">
          <p className="font-display text-3xl">Muy pronto.</p>
          <p className="mt-3">Estamos armando las cajitas de esta temporada. Escríbenos y te avisamos cuando salgan.</p>
          <a
            href={waLink(settings.whatsapp, "Hola LILA, quiero que me avisen cuando salgan las cajitas de navidad.")}
            target="_blank"
            rel="noreferrer"
            className="label mt-6 inline-flex h-12 items-center bg-vino px-6 text-fondo"
          >
            Avísame por WhatsApp
          </a>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <li key={c.id} id={c.id} className="scroll-mt-32 border border-vino/40 p-6">
              <p className="label text-[0.625rem] text-vino-2">{c.subtitulo}</p>
              <h2 className="mt-2 font-display text-3xl">{c.nombre}</h2>
              {c.descripcion && <p className="mt-3 text-sm">{c.descripcion}</p>}
              <div className="mt-6 flex items-center justify-between gap-4">
                {c.precio != null && <span className="font-medium">{cop(c.precio)}</span>}
                <a
                  href={waLink(settings.whatsapp, `Hola LILA, quiero la cajita ${c.nombre}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="label inline-flex h-11 items-center bg-vino px-4 text-fondo"
                >
                  Pedir por WhatsApp
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
