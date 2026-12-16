// Catálogo del Canva (precios COP). Sirve de semilla para Supabase y de respaldo local sin base de datos.
// `revisar`: dato dudoso que hay que confirmar con la clienta. Fotos: pendiente de emparejar.

export type SeedProduct = {
  nombre: string;
  marca: string;
  cat: "rostro" | "ojos" | "labios" | "accesorios";
  precio: number;
  tonos?: string[];
  revisar?: string;
};

export const SEED_CATEGORIES = [
  { nombre: "Rostro", slug: "rostro", orden: 1 },
  { nombre: "Ojos", slug: "ojos", orden: 2 },
  { nombre: "Labios", slug: "labios", orden: 3 },
  { nombre: "Accesorios", slug: "accesorios", orden: 4 },
] as const;

export const SEED_PRODUCTS: SeedProduct[] = [
  // Rostro
  { nombre: "Base líquida 1st Scene", marca: "Atenea", cat: "rostro", precio: 58000, tonos: ["2", "4", "5", "6"] },
  { nombre: "Corrector Pure Cover 6 g", marca: "Majikal", cat: "rostro", precio: 32000, tonos: ["02", "03", "04"] },
  { nombre: "Polvo suelto 1st Scene", marca: "Atenea", cat: "rostro", precio: 38000 },
  { nombre: "Polvo suelto Banana", marca: "Lula", cat: "rostro", precio: 16000 },
  { nombre: "Soft Powder 10 g", marca: "Montoc", cat: "rostro", precio: 36000 },
  { nombre: "Polvo suelto tamaño regular", marca: "Majikal", cat: "rostro", precio: 46000 },
  { nombre: "Bloom Filter Premium (pequeño)", marca: "Bloomshell", cat: "rostro", precio: 30000 },
  { nombre: "Bloom x2 Set 03 White/Natural", marca: "Bloomshell", cat: "rostro", precio: 41000 },
  { nombre: "Dúo Allure rubor crema y compacto", marca: "Atenea", cat: "rostro", precio: 48000, tonos: ["Night Cherry/Pink Crush", "Pink Pearl/Salmon"], revisar: "precio emparejado por posición en el Canva" },
  { nombre: "Rubor cremoso en barra Collection", marca: "Atenea", cat: "rostro", precio: 39000, revisar: "aparece también un rubor en barra a 28.000" },
  { nombre: "Rubor en barra", marca: "Por confirmar", cat: "rostro", precio: 28000, tonos: ["Radiant Rose", "Peachy Keen"], revisar: "marca y precio (39.000 vs 28.000)" },
  { nombre: "Rubor compacto Sublime", marca: "Atenea", cat: "rostro", precio: 40000, tonos: ["Sundown"] },
  { nombre: "Iluminador efecto húmedo Sublime", marca: "Atenea", cat: "rostro", precio: 39000, tonos: ["01"] },
  { nombre: "Iluminador en barra", marca: "Atenea", cat: "rostro", precio: 39000, tonos: ["Taffy"] },
  { nombre: "Dúo Allure bronzer crema y compacto", marca: "Atenea", cat: "rostro", precio: 48000, tonos: ["Gobi"] },
  { nombre: "Fijador Dixy Fix 80 ml", marca: "Montoc", cat: "rostro", precio: 41000 },
  { nombre: "Fijador de maquillaje", marca: "Lula", cat: "rostro", precio: 16000 },
  { nombre: "Fijador Naba 60 ml", marca: "Naba", cat: "rostro", precio: 26000 },
  // Ojos
  { nombre: "Sombras individuales Soft Touch", marca: "Atenea", cat: "ojos", precio: 21000, tonos: ["Lanai", "Lilo", "Oki"] },
  { nombre: "Gel Bloom Lamination", marca: "Bloomshell", cat: "ojos", precio: 18000 },
  { nombre: "Gel de cejas", marca: "Melu", cat: "ojos", precio: 19000 },
  { nombre: "Kit de cejas", marca: "Ani-K", cat: "ojos", precio: 22000 },
  { nombre: "Brow Wax Ultra", marca: "Montoc", cat: "ojos", precio: 28000, tonos: ["0.1 Light", "0.2 Medium"] },
  { nombre: "Pestañina", marca: "Prosa", cat: "ojos", precio: 20000 },
  { nombre: "Pestañina a prueba de agua", marca: "Atenea", cat: "ojos", precio: 28000 },
  { nombre: "Paleta Light Set", marca: "Montoc", cat: "ojos", precio: 55000, tonos: ["Aurora"] },
  { nombre: "Paleta Storytime Sublime", marca: "Atenea", cat: "ojos", precio: 125000 },
  { nombre: "Paleta Essential facial", marca: "Atenea", cat: "ojos", precio: 49000 },
  { nombre: "Paleta Cocoa", marca: "Atenea", cat: "ojos", precio: 100000 },
  // Labios
  { nombre: "Click Lipstick", marca: "Atenea", cat: "labios", precio: 28000, tonos: ["Mahogany", "Cocoa", "Opal", "Amber"] },
  { nombre: "Peptide Lipbalm", marca: "Atenea", cat: "labios", precio: 36000, tonos: ["Sweet Vanilla", "Pink Sugar", "Cherry Spark", "Hot Chocolate"] },
  { nombre: "Hug Teddy bálsamo con peluche coleccionable", marca: "Majikal", cat: "labios", precio: 40000, tonos: ["Gatito", "Conejito", "Panda"] },
  { nombre: "Espejo con brillo hidratante", marca: "Bloomshell", cat: "labios", precio: 27000, tonos: ["Nude", "Transparente"] },
  { nombre: "Gloss Dolce Destello", marca: "Bloomshell", cat: "labios", precio: 19000 },
  { nombre: "Spiral Gloss", marca: "Montoc", cat: "labios", precio: 25000, tonos: ["Susu", "Tacey", "Yasu", "Kafu"] },
  { nombre: "Gloss Esplendor", marca: "Bloomshell", cat: "labios", precio: 16000 },
  { nombre: "Lápiz delineador de labios", marca: "Atenea", cat: "labios", precio: 13000, tonos: ["Dark Sand", "Clear Wine", "Sunrise"] },
  // Accesorios
  { nombre: "Perfume capilar mini", marca: "Milagros", cat: "accesorios", precio: 13000, tonos: ["Irresistible", "Sublime", "Majestuosa", "Bali"] },
  { nombre: "Kit de mini brochas", marca: "Montoc", cat: "accesorios", precio: 69000 },
  { nombre: "Esponja XL", marca: "Bloomshell", cat: "accesorios", precio: 11000 },
  { nombre: "Esponja", marca: "Bloomshell", cat: "accesorios", precio: 7000 },
];

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
