import { redirect } from "next/navigation";
import Nav from "@/components/admin/Nav";
import { crearClienteServidor } from "@/lib/supabase/server";
import { supabaseConfigurado } from "@/lib/supabase/client";

// El middleware ya protege /admin; esta comprobación es la segunda barrera del panel.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigurado) redirect("/admin/login");
  const sb = await crearClienteServidor();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <>
      <Nav />
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-4">{children}</div>
    </>
  );
}
