import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "LILA Makeup Store, maquillaje de marcas y cajitas de temporada desde Túquerres, Nariño.",
};

const POR_COMPLETAR = "[por completar con la emprendedora]";

// Lee de settings.nosotros las claves quien, ofrecemos y foto. Si no existen, muestra el texto de relleno.
export default async function NosotrosPage() {
  const settings = await getSettings().catch(() => null);
  const n = (settings?.nosotros ?? {}) as Record<string, unknown>;
  const quien = typeof n.quien === "string" ? n.quien : null;
  const ofrecemos = typeof n.ofrecemos === "string" ? n.ofrecemos : null;
  const foto = typeof n.foto === "string" ? n.foto : null;
  const whatsapp = settings?.whatsapp ?? "573124477123";

  return (
    <div className="mx-auto max-w-7xl px-5 md:px-12">
      <section className="py-16 md:py-24">
        <p className="label text-vino-2">Nosotros</p>
        <h1 className="mt-4 font-display text-5xl md:text-7xl">LILA Makeup Store</h1>
        <p className="mt-6 max-w-xl text-lg">Maquillaje de marcas, cajitas de temporada y favoritos del momento, desde Túquerres, Nariño.</p>
        <p className="label mt-6 inline-block border border-vino/60 px-3 py-1 text-[0.625rem]">Texto provisional</p>
      </section>

      <section className="grid gap-10 border-t border-vino/15 py-16 md:grid-cols-2 md:py-20">
        <div className="aspect-[4/5] overflow-hidden bg-fondo ring-1 ring-inset ring-vino/40">
          {foto ? (
            <img src={foto} alt="Fotografía de la emprendedora" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm">Foto pendiente</div>
          )}
        </div>
        <div>
          <p className="label text-vino-2">Quién soy</p>
          <p className="mt-4 font-display text-3xl">{quien ?? POR_COMPLETAR}</p>
        </div>
      </section>

      <section className="border-t border-vino/15 py-16 md:py-20">
        <p className="label text-vino-2">Qué ofrecemos</p>
        <p className="mt-4 max-w-2xl text-lg">{ofrecemos ?? POR_COMPLETAR}</p>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {["Rostro", "Ojos", "Labios", "Accesorios"].map((c) => (
            <li key={c} className="border border-vino/60 px-3 py-2">{c}</li>
          ))}
        </ul>
      </section>

      <section className="border-t border-vino/15 py-16 md:py-20">
        <p className="label text-vino-2">Cómo comprar</p>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            ["Elige", "Recorre el catálogo y agrega tus productos a la bolsa."],
            ["Pide por WhatsApp", "Envía tu pedido desde la bolsa; te confirmamos el total."],
            ["Paga", "Con Nequi o en efectivo."],
          ].map(([titulo, texto], i) => (
            <li key={titulo} className="border-t-2 border-vino pt-4">
              <p className="font-display text-2xl">
                {i + 1}. {titulo}
              </p>
              <p className="mt-2 text-sm">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-vino/15 py-16 md:py-20">
        <p className="label text-vino-2">Preguntas frecuentes</p>
        <dl className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {[
            ["¿Cómo pago?", "Por Nequi al 312 4477123 o en efectivo. Te confirmamos el total por WhatsApp antes de pagar."],
            ["¿Cómo hago el pedido?", "Agrega los productos a la bolsa y envía el pedido por WhatsApp; no necesitas crear cuenta."],
            ["¿Hacen envíos?", settings?.entregas ?? POR_COMPLETAR],
            ["¿Cuál es el horario de atención?", settings?.horario ?? POR_COMPLETAR],
          ].map(([pregunta, respuesta]) => (
            <div key={pregunta}>
              <dt className="font-display text-2xl">{pregunta}</dt>
              <dd className="mt-2 text-sm">{respuesta}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-vino/15 py-16 text-center md:py-20">
        <p className="font-display text-3xl">¿Tienes una pregunta?</p>
        <a
          href={waLink(whatsapp, "Hola LILA, quiero hacerte una pregunta.")}
          target="_blank"
          rel="noreferrer"
          className="label mt-6 inline-flex h-12 items-center bg-vino px-6 text-fondo"
        >
          Escríbenos por WhatsApp
        </a>
      </section>
    </div>
  );
}
