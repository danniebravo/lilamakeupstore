// Catálogo del Canva (precios COP). Sirve de semilla para Supabase y de respaldo local sin base de datos.
// `revisar`: dato dudoso que hay que confirmar con la clienta. Fotos: pendiente de emparejar.

export type SeedProduct = {
  nombre: string;
  marca: string;
  cat: "rostro" | "ojos" | "labios" | "accesorios";
  precio: number;
  tonos?: string[];
  revisar?: string;
  fotos?: string[];
};

export const SEED_CATEGORIES = [
  { nombre: "Rostro", slug: "rostro", orden: 1 },
  { nombre: "Ojos", slug: "ojos", orden: 2 },
  { nombre: "Labios", slug: "labios", orden: 3 },
  { nombre: "Accesorios", slug: "accesorios", orden: 4 },
] as const;

export const SEED_PRODUCTS: SeedProduct[] = [
  // Rostro
  { nombre: "Base líquida 1st Scene", marca: "Atenea", cat: "rostro", precio: 58000, tonos: ["2", "4", "5", "6"] , fotos: ["/productos/atenea-base-liquida-1st-scene-1.png", "/productos/atenea-base-liquida-1st-scene-2.png", "/productos/atenea-base-liquida-1st-scene-3.png"] },
  { nombre: "Corrector Pure Cover 6 g", marca: "Majikal", cat: "rostro", precio: 32000, tonos: ["02", "03", "04"] , fotos: ["/productos/majikal-corrector-pure-cover-6-g-1.png", "/productos/majikal-corrector-pure-cover-6-g-2.png", "/productos/majikal-corrector-pure-cover-6-g-3.png"] },
  { nombre: "Polvo suelto 1st Scene", marca: "Atenea", cat: "rostro", precio: 38000 , fotos: ["/productos/atenea-polvo-suelto-1st-scene-1.png", "/productos/atenea-polvo-suelto-1st-scene-2.png"] },
  { nombre: "Polvo suelto Banana", marca: "Lula", cat: "rostro", precio: 16000 , fotos: ["/productos/lula-polvo-suelto-banana-1.png", "/productos/lula-polvo-suelto-banana-2.png"] },
  { nombre: "Soft Powder 10 g", marca: "Montoc", cat: "rostro", precio: 36000 , fotos: ["/productos/montoc-soft-powder-10-g-1.png", "/productos/montoc-soft-powder-10-g-2.png", "/productos/montoc-soft-powder-10-g-3.png"] },
  { nombre: "Polvo suelto tamaño regular", marca: "Majikal", cat: "rostro", precio: 46000 , fotos: ["/productos/majikal-polvo-suelto-tamano-regular-1.png", "/productos/majikal-polvo-suelto-tamano-regular-2.png"] },
  { nombre: "Bloom Filter Premium (pequeño)", marca: "Bloomshell", cat: "rostro", precio: 30000 , fotos: ["/productos/bloomshell-bloom-filter-premium-pequeno-1.png", "/productos/bloomshell-bloom-filter-premium-pequeno-2.png"] },
  { nombre: "Bloom x2 Set 03 White/Natural", marca: "Bloomshell", cat: "rostro", precio: 41000 , fotos: ["/productos/bloomshell-bloom-x2-set-03-white-natural-1.png", "/productos/bloomshell-bloom-x2-set-03-white-natural-2.png"] },
  { nombre: "Dúo Allure rubor crema y compacto", marca: "Atenea", cat: "rostro", precio: 48000, tonos: ["Night Cherry/Pink Crush"], fotos: ["/productos/atenea-duo-allure-rubor-crema-y-compacto-1.png", "/productos/atenea-duo-allure-rubor-crema-y-compacto-2.png", "/productos/atenea-duo-allure-rubor-crema-y-compacto-3.png"] },
  { nombre: "Rubor 1st Scene", marca: "Atenea", cat: "rostro", precio: 48000, tonos: ["Pink Pearl", "Salmon"], fotos: ["/productos/atenea-rubor-1st-scene-1.png"] },
  { nombre: "Rubor cremoso en barra Collection", marca: "Atenea", cat: "rostro", precio: 39000, tonos: ["Sugar Plum", "Pink Chai", "Cherry Pie", "Scarlet Fever"], fotos: ["/productos/atenea-rubor-cremoso-en-barra-collection-1.png", "/productos/atenea-rubor-cremoso-en-barra-collection-2.png"] },
  { nombre: "Rubor cremoso Sublime", marca: "Atenea", cat: "rostro", precio: 28000, tonos: ["Radiant Rose", "Peachy Keen"], fotos: ["/productos/atenea-rubor-compacto-sublime-3.png", "/productos/atenea-rubor-compacto-sublime-4.png"] },
  { nombre: "Rubor compacto Sublime", marca: "Atenea", cat: "rostro", precio: 40000, tonos: ["Sundown"] , fotos: ["/productos/atenea-rubor-compacto-sublime-1.png", "/productos/atenea-rubor-compacto-sublime-2.png"] },
  { nombre: "Iluminador efecto húmedo Sublime", marca: "Atenea", cat: "rostro", precio: 39000, tonos: ["01"] , fotos: ["/productos/atenea-iluminador-efecto-humedo-sublime-1.png", "/productos/atenea-iluminador-efecto-humedo-sublime-2.png", "/productos/atenea-iluminador-efecto-humedo-sublime-3.png"] },
  { nombre: "Iluminador en barra", marca: "Atenea", cat: "rostro", precio: 39000, tonos: ["Taffy"] , fotos: ["/productos/atenea-iluminador-en-barra-1.png", "/productos/atenea-iluminador-en-barra-2.png", "/productos/atenea-iluminador-en-barra-3.png", "/productos/atenea-iluminador-en-barra-4.png"] },
  { nombre: "Dúo Allure bronzer crema y compacto", marca: "Atenea", cat: "rostro", precio: 48000, tonos: ["Gobi"] , fotos: ["/productos/atenea-duo-allure-bronzer-crema-y-compacto-1.png", "/productos/atenea-duo-allure-bronzer-crema-y-compacto-2.png"] },
  { nombre: "Fijador Dixy Fix 80 ml", marca: "Montoc", cat: "rostro", precio: 41000 , fotos: ["/productos/montoc-fijador-dixy-fix-80-ml-1.png", "/productos/montoc-fijador-dixy-fix-80-ml-2.png"] },
  { nombre: "Fijador de maquillaje", marca: "Lula", cat: "rostro", precio: 16000 , fotos: ["/productos/lula-fijador-de-maquillaje-1.png", "/productos/lula-fijador-de-maquillaje-2.png"] },
  { nombre: "Fijador Naba 60 ml", marca: "Naba", cat: "rostro", precio: 26000 , fotos: ["/productos/naba-fijador-naba-60-ml-1.png"] },
  // Ojos
  { nombre: "Sombras individuales Soft Touch", marca: "Atenea", cat: "ojos", precio: 21000, tonos: ["Lanai", "Lilo", "Oki"] , fotos: ["/productos/atenea-sombras-individuales-soft-touch-1.png", "/productos/atenea-sombras-individuales-soft-touch-2.png", "/productos/atenea-sombras-individuales-soft-touch-3.png"] },
  { nombre: "Gel Bloom Lamination", marca: "Bloomshell", cat: "ojos", precio: 18000 },
  { nombre: "Gel de cejas", marca: "Melu", cat: "ojos", precio: 19000 },
  { nombre: "Kit de cejas", marca: "Ani-K", cat: "ojos", precio: 22000, tonos: ["0.1 Light", "0.2 Medium"], fotos: ["/productos/ani-k-kit-de-cejas-1.png", "/productos/ani-k-kit-de-cejas-2.png"] },
  { nombre: "Brow Wax Ultra", marca: "Montoc", cat: "ojos", precio: 28000, fotos: ["/productos/montoc-brow-wax-ultra-1.png", "/productos/montoc-brow-wax-ultra-2.png", "/productos/montoc-brow-wax-ultra-3.png"] },
  { nombre: "Pestañina", marca: "Prosa", cat: "ojos", precio: 20000 , fotos: ["/productos/prosa-pestanina-1.png", "/productos/prosa-pestanina-2.png"] },
  { nombre: "Pestañina a prueba de agua", marca: "Atenea", cat: "ojos", precio: 28000 , fotos: ["/productos/atenea-pestanina-a-prueba-de-agua-1.png", "/productos/atenea-pestanina-a-prueba-de-agua-2.png"] },
  { nombre: "Paleta Light Set", marca: "Montoc", cat: "ojos", precio: 55000, tonos: ["Aurora"] , fotos: ["/productos/montoc-paleta-light-set-1.png", "/productos/montoc-paleta-light-set-2.png", "/productos/montoc-paleta-light-set-3.png"] },
  { nombre: "Paleta Storytime Sublime", marca: "Atenea", cat: "ojos", precio: 125000 , fotos: ["/productos/atenea-paleta-storytime-sublime-1.png", "/productos/atenea-paleta-storytime-sublime-2.png", "/productos/atenea-paleta-storytime-sublime-3.png"] },
  { nombre: "Paleta Essential facial", marca: "Atenea", cat: "ojos", precio: 49000 , fotos: ["/productos/atenea-paleta-essential-facial-1.png", "/productos/atenea-paleta-essential-facial-2.png", "/productos/atenea-paleta-essential-facial-3.png"] },
  { nombre: "Paleta Cocoa", marca: "Atenea", cat: "ojos", precio: 100000 , fotos: ["/productos/atenea-paleta-cocoa-1.png", "/productos/atenea-paleta-cocoa-2.png"] },
  // Labios
  { nombre: "Click Lipstick", marca: "Atenea", cat: "labios", precio: 28000, tonos: ["Mahogany", "Cocoa", "Opal", "Amber"] , fotos: ["/productos/atenea-click-lipstick-1.png", "/productos/atenea-click-lipstick-2.png", "/productos/atenea-click-lipstick-3.png", "/productos/atenea-click-lipstick-4.png", "/productos/atenea-click-lipstick-5.png"] },
  { nombre: "Peptide Lipbalm", marca: "Atenea", cat: "labios", precio: 36000, tonos: ["Sweet Vanilla", "Pink Sugar", "Cherry Spark", "Hot Chocolate"] , fotos: ["/productos/atenea-peptide-lipbalm-1.png", "/productos/atenea-peptide-lipbalm-2.png", "/productos/atenea-peptide-lipbalm-3.png", "/productos/atenea-peptide-lipbalm-4.png", "/productos/atenea-peptide-lipbalm-5.png", "/productos/atenea-peptide-lipbalm-6.png"] },
  { nombre: "Hug Teddy bálsamo con peluche coleccionable", marca: "Majikal", cat: "labios", precio: 40000, tonos: ["Gatito", "Conejito", "Panda"] , fotos: ["/productos/majikal-hug-teddy-balsamo-con-peluche-coleccionable-1.png", "/productos/majikal-hug-teddy-balsamo-con-peluche-coleccionable-2.png", "/productos/majikal-hug-teddy-balsamo-con-peluche-coleccionable-3.png"] },
  { nombre: "Espejo con brillo hidratante", marca: "Bloomshell", cat: "labios", precio: 27000, tonos: ["Nude", "Transparente"] , fotos: ["/productos/bloomshell-espejo-con-brillo-hidratante-1.png", "/productos/bloomshell-espejo-con-brillo-hidratante-2.png"] },
  { nombre: "Gloss Dolce Destello", marca: "Bloomshell", cat: "labios", precio: 19000 , fotos: ["/productos/bloomshell-gloss-dolce-destello-1.png", "/productos/bloomshell-gloss-dolce-destello-2.png"] },
  { nombre: "Spiral Gloss", marca: "Montoc", cat: "labios", precio: 25000, tonos: ["Susu", "Tacey", "Yasu", "Kafu"] , fotos: ["/productos/montoc-spiral-gloss-1.png", "/productos/montoc-spiral-gloss-2.png", "/productos/montoc-spiral-gloss-3.png"] },
  { nombre: "Gloss Esplendor", marca: "Bloomshell", cat: "labios", precio: 16000, tonos: ["Ref 1 Nude", "Ref 2 Cherry", "Ref 3 Petal"], fotos: ["/productos/bloomshell-gloss-esplendor-1.png", "/productos/bloomshell-gloss-esplendor-2.png"] },
  { nombre: "Lápiz delineador de labios", marca: "Atenea", cat: "labios", precio: 13000, tonos: ["Dark Sand", "Clear Wine", "Sunrise"] , fotos: ["/productos/atenea-lapiz-delineador-de-labios-1.png", "/productos/atenea-lapiz-delineador-de-labios-2.png", "/productos/atenea-lapiz-delineador-de-labios-3.png", "/productos/atenea-lapiz-delineador-de-labios-4.png"] },
  // Accesorios
  { nombre: "Perfume capilar mini", marca: "Milagros", cat: "accesorios", precio: 13000, tonos: ["Irresistible", "Sublime", "Majestuosa", "Bali"] , fotos: ["/productos/milagros-perfume-capilar-mini-1.png", "/productos/milagros-perfume-capilar-mini-2.png", "/productos/milagros-perfume-capilar-mini-3.png"] },
  { nombre: "Kit de mini brochas", marca: "Montoc", cat: "accesorios", precio: 69000 , fotos: ["/productos/montoc-kit-de-mini-brochas-1.png", "/productos/montoc-kit-de-mini-brochas-2.png", "/productos/montoc-kit-de-mini-brochas-3.png"] },
  { nombre: "Esponja XL", marca: "Bloomshell", cat: "accesorios", precio: 11000 },
  { nombre: "Esponja", marca: "Bloomshell", cat: "accesorios", precio: 7000 },
];

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
