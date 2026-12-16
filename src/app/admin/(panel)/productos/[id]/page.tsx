import ProductoForm from "@/components/admin/ProductoForm";

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductoForm id={id} />;
}
