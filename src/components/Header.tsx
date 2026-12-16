import Image from "next/image";
import Link from "next/link";
import BagButton from "@/components/cart/BagButton";
import MegaMenu from "@/components/nav/MegaMenu";
import MobileMenu from "@/components/nav/MobileMenu";
import type { BestItem } from "@/lib/data";
import type { Category } from "@/lib/types";

export default function Header({ categories, best }: { categories: Category[]; best: BestItem[] }) {
  const principales = categories.filter((c) => !c.padre_id);
  return (
    <>
      <p className="label bg-vino px-4 py-2 text-center text-[0.6875rem] text-fondo">
        Pide por WhatsApp<span className="hidden sm:inline"> · Paga con Nequi o efectivo</span>
      </p>
      {/* sin backdrop-filter: crearía un bloque contenedor para los paneles fijos del menú */}
      <header className="sticky top-0 z-40 bg-fondo/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 md:px-12">
          {/* el PNG trae margen rosa alrededor: se enmarca con CSS, el archivo no se modifica */}
          <Link href="/" aria-label="LILA Makeup Store, inicio" className="relative block aspect-[1010/470] h-14 overflow-hidden">
            {/* contenido real del PNG: x 318-1286, y 280-712 de 1536x1024, con ~20px de aire */}
            <Image src="/brand/logo-horizontal.png" alt="LILA Makeup Store" width={1536} height={1024} priority className="absolute h-auto max-w-none" style={{ width: "152%", left: "-29.6%", top: "-55.1%" }} />
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="nav-fade flex items-center gap-8">
              <MegaMenu categories={principales} best={best} />
              <li>
                <Link href="/cajitas" className="label link-grow flex h-11 items-center">
                  Cajitas
                </Link>
              </li>
              <li>
                <Link href="/nosotros" className="label link-grow flex h-11 items-center">
                  Nosotros
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <MobileMenu categories={principales} best={best} />
            <BagButton />
          </div>
        </div>
      </header>
    </>
  );
}
