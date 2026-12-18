import { getSettings } from "@/lib/data";

// Lo llama el cron diario de vercel.json: una lectura a Supabase evita que el plan gratis pause el proyecto por inactividad.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getSettings();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
