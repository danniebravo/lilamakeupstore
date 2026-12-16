import Link from "next/link";
import CajitasLista from "@/components/admin/CajitasLista";

export default function CajitasPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl leading-tight">Cajitas</h1>
        <Link
          href="/admin/cajitas/nueva"
          className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-vino px-5 font-medium text-fondo"
        >
          + Nueva
        </Link>
      </div>
      <CajitasLista />
    </div>
  );
}
