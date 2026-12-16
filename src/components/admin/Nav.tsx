"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";

const PESTANAS = [
  { href: "/admin/productos", texto: "Productos" },
  { href: "/admin/categorias", texto: "Categorías" },
  { href: "/admin/cajitas", texto: "Cajitas" },
  { href: "/admin/ajustes", texto: "Ajustes" },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  async function salir() {
    await getSupabase().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-malva/40 bg-fondo px-4 py-3">
        <p className="font-display text-2xl leading-none">LILA</p>
        <button
          type="button"
          onClick={salir}
          className="min-h-12 rounded-full border-2 border-vino px-5 font-medium text-vino"
        >
          Salir
        </button>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-malva/40 bg-fondo">
        {PESTANAS.map((p) => {
          const activa = pathname.startsWith(p.href);
          return (
            <Link
              key={p.href}
              href={p.href}
              aria-current={activa ? "page" : undefined}
              className={`flex min-h-14 items-center justify-center px-1 text-center text-sm font-medium ${
                activa ? "bg-vino text-fondo" : "text-vino"
              }`}
            >
              {p.texto}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
