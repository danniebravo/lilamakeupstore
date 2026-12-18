import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CatalogGrid from "@/components/catalog/CatalogGrid";
import { getCategories, getProducts, getSettings } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug;
  const cat = (await getCategories().catch(() => [])).find((c) => c.slug === slug);
  return cat ? { title: cat.nombre, description: `${cat.nombre}: maquillaje de marcas en LILA Makeup Store. Pide por WhatsApp.` } : {};
}

export default async function CategoriaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categorias, settings] = await Promise.all([getCategories(), getSettings()]);
  const cat = categorias.find((c) => c.slug === slug);
  if (!cat) notFound();

  const [productos, subs] = await Promise.all([
    getProducts({ categorySlug: slug }),
    Promise.all(
      categorias
        .filter((c) => c.padre_id === cat.id)
        .map(async (c) => ({ ...c, count: (await getProducts({ categorySlug: c.slug })).length })),
    ),
  ]);

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 md:px-12 md:py-16">
      <nav aria-label="Ruta" className="label flex min-h-11 items-center text-[0.625rem]">
        <Link href="/" className="link-grow inline-flex h-11 items-center">Inicio</Link>&nbsp;/&nbsp;<span>{cat.nombre}</span>
      </nav>
      <h1 className="mt-4 font-display text-5xl md:text-7xl">{cat.nombre}</h1>

      {subs.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2">
          {subs.map((s) => (
            <li key={s.id}>
              <Link href={`/categoria/${s.slug}`} className="label inline-flex h-11 items-center border border-vino/60 px-4 link-grow">
                {s.nombre} <span className="ml-2">({s.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8">
        <CatalogGrid products={productos} whatsapp={settings.whatsapp} />
      </div>
    </section>
  );
}
