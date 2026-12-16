import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function crearClienteServidor() {
  const almacen = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (cs) => {
        // En Server Components no se pueden escribir cookies; el middleware las refresca.
        try {
          cs.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          /* ignorado a propósito */
        }
      },
    },
  });
}
