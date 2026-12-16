import CajitaForm from "@/components/admin/CajitaForm";

export default async function EditarCajitaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CajitaForm id={id} />;
}
