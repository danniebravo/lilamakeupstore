import CategoriasPanel from "@/components/admin/CategoriasPanel";

export default function CategoriasPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-display text-3xl leading-tight">Categorías</h1>
      <CategoriasPanel />
    </div>
  );
}
