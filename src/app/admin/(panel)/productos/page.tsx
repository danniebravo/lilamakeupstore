import Link from "next/link";
import ProductosLista from "@/components/admin/ProductosLista";

export default function ProductosPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-tight">Productos</h1>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-vino px-5 font-medium text-fondo"
        >
          + Nuevo
        </Link>
      </div>
      <ProductosLista />
    </div>
  );
}
