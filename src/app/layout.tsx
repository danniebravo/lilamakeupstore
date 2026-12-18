import type { Metadata } from "next";
import { Fraunces, Jost } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import { CartProvider } from "@/components/cart/CartProvider";
import WhatsAppFab from "@/components/nav/WhatsAppFab";
import { getBest, getCategories, getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { WA_NUMERO_DEFAULT } from "@/lib/whatsapp";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK"] });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });

const DESCRIPCION = "Maquillaje, cajitas de navidad y favoritos del momento. Pide por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "LILA Makeup Store", template: "%s | LILA Makeup Store" },
  description: DESCRIPCION,
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "LILA Makeup Store",
    description: DESCRIPCION,
    images: [{ url: "/brand/logo-circulo.png", width: 1254, height: 1254 }],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // un fallo de Supabase no debe tumbar el sitio (ni /admin/login): se sirven listas vacías y el número por defecto
  const [categories, best, settings] = await Promise.all([
    getCategories().catch(() => []),
    getBest().catch(() => []),
    getSettings().catch(() => ({ whatsapp: WA_NUMERO_DEFAULT, nequi: "", anuncio: null, entregas: null, horario: null, nosotros: {} })),
  ]);

  return (
    <html lang="es" className={`${fraunces.variable} ${jost.variable}`}>
      <body className="flex min-h-svh flex-col">
        <CartProvider>
          <Header categories={categories} best={best} />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer whatsapp={settings.whatsapp} />
          <WhatsAppFab whatsapp={settings.whatsapp} />
        </CartProvider>
      </body>
    </html>
  );
}
