import type { HeroItem } from "./hero-data";

// SOLO desarrollo: cajitas de demostración con precios inventados. Nunca se muestran en producción.
// Geometría de las hojas placeholder (celdas 2x2 de 2048 px).
export const BBOXES: HeroItem["bboxes"] = [
  { x: 220, y: 380, w: 608, h: 1020 },
  { x: 1236, y: 212, w: 600, h: 600 },
  { x: 252, y: 1276, w: 520, h: 520 },
  { x: 1296, y: 1296, w: 480, h: 480 },
];

export const DEMO_ITEMS: HeroItem[] = [
  {
    id: "dulce-encanto",
    nombre: "Dulce encanto",
    palabra: "Dulce",
    subtitulo: "Edición navidad",
    precio: 185000,
    stock: 4,
    descripcion: "Una cajita con brillo y color para regalar en diciembre, con tres productos de maquillaje escogidos.",
    tema: "rosa",
    hojaUrl: "/placeholder/placeholder-dulce-encanto.svg",
    bboxes: BBOXES,
    incluye: [
      { nombre: "Brillo estelar", tono: "Dorado", itemIndex: 1 },
      { nombre: "Sombra compacta", tono: "Malva", itemIndex: 2 },
      { nombre: "Esmalte de temporada", tono: "Blanco", itemIndex: 3 },
    ],
  },
  {
    id: "esplendor",
    nombre: "Esplendor",
    palabra: "Esplendor",
    subtitulo: "Edición navidad",
    precio: 240000,
    stock: 12,
    descripcion: "La cajita más completa de la temporada, pensada para quien tiene a varias personas en la lista.",
    tema: "vino",
    hojaUrl: "/placeholder/placeholder-esplendor.svg",
    bboxes: BBOXES,
    incluye: [
      { nombre: "Brillo estelar", tono: "Dorado", itemIndex: 1 },
      { nombre: "Sombra compacta", tono: "Malva", itemIndex: 2 },
      { nombre: "Esmalte de temporada", tono: "Blanco", itemIndex: 3 },
    ],
  },
  {
    id: "brillo-navidad",
    nombre: "Brillo de Navidad",
    palabra: "Brillo",
    subtitulo: "Edición navidad",
    precio: 150000,
    stock: 0,
    descripcion: "Agotada en esta demostración: así se ve el estado sin stock y el aviso por WhatsApp.",
    tema: "empolvado",
    hojaUrl: "/placeholder/placeholder-brillo-navidad.svg",
    bboxes: BBOXES,
    incluye: [
      { nombre: "Brillo estelar", tono: "Dorado", itemIndex: 1 },
      { nombre: "Sombra compacta", tono: "Malva", itemIndex: 2 },
      { nombre: "Esmalte de temporada", tono: "Blanco", itemIndex: 3 },
    ],
  },
];
