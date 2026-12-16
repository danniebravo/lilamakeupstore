import Image from "next/image";
import Link from "next/link";

const NAV = [
  ["Rostro", "/categoria/rostro"],
  ["Ojos", "/categoria/ojos"],
  ["Labios", "/categoria/labios"],
  ["Accesorios", "/categoria/accesorios"],
  ["Cajitas", "/cajitas"],
  ["Nosotros", "/nosotros"],
] as const;

export default function Header() {
  return (
    <>
      <p className="label bg-vino px-4 py-2 text-center text-[0.6875rem] text-fondo">
        Pide por WhatsApp<span className="hidden sm:inline"> · Paga con Nequi o efectivo</span>
      </p>
      <header className="sticky top-0 z-40 bg-fondo/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2 md:px-12">
          {/* el PNG trae margen rosa alrededor: se enmarca con CSS, el archivo no se modifica */}
          <Link href="/" aria-label="LILA Makeup Store, inicio" className="relative block aspect-[1010/470] h-14 overflow-hidden">
            {/* contenido real del PNG: x 318-1286, y 280-712 de 1536x1024, con ~20px de aire */}
            <Image src="/brand/logo-horizontal.png" alt="LILA Makeup Store" width={1536} height={1024} priority className="absolute h-auto max-w-none" style={{ width: "152%", left: "-29.6%", top: "-55.1%" }} />
          </Link>
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="nav-fade flex gap-8">
              {NAV.map(([name, href]) => (
                <li key={href}>
                  <Link href={href} className="label link-grow py-2">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/bolsa" className="label link-grow py-2">
            Bolsa
          </Link>
        </div>
        <nav aria-label="Principal móvil" className="overflow-x-auto md:hidden">
          <ul className="flex gap-6 whitespace-nowrap px-5 pb-2">
            {NAV.map(([name, href]) => (
              <li key={href}>
                <Link href={href} className="label inline-block py-3">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}
