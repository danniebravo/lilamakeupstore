import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel · LILA",
  robots: { index: false, follow: false },
};

// El layout raíz pinta el header, anuncio, footer y botón de WhatsApp en todas las rutas. No se toca ese layout:
// aquí se oculta todo hijo directo de body salvo <main> (donde va el admin) y los elementos internos de Next.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root min-h-svh flex-1 bg-fondo text-vino">
      <style>{
        "body:has(.admin-root) > :not(main):not(script):not(nextjs-portal):not(next-route-announcer) { display: none; }"
      }</style>
      {children}
    </div>
  );
}
