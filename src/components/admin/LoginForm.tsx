"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getSupabase, supabaseConfigurado } from "@/lib/supabase/client";
import { Aviso, Boton, Campo, inputCls, mensajeError } from "@/components/admin/ui";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [entrando, setEntrando] = useState(false);

  if (!supabaseConfigurado) {
    return (
      <Aviso tipo="info">
        Falta conectar la base de datos. Cuando esté lista, aquí podrás entrar al panel.
      </Aviso>
    );
  }

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setEntrando(true);
    setError(null);
    try {
      const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password: clave });
      if (error) {
        setError(error.status === 400 ? "Correo o contraseña incorrectos." : "No se pudo entrar. Revisa tu conexión.");
        return;
      }
      router.replace("/admin/productos");
      router.refresh();
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setEntrando(false);
    }
  }

  return (
    <form onSubmit={entrar} className="flex flex-col gap-4">
      <Campo label="Correo">
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
      </Campo>
      <Campo label="Contraseña">
        <input
          type="password"
          autoComplete="current-password"
          required
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className={inputCls}
        />
      </Campo>
      {error && <Aviso tipo="error">{error}</Aviso>}
      <button
        type="submit"
        disabled={entrando}
        className="min-h-12 rounded-full bg-vino px-5 py-3 text-base font-medium text-fondo disabled:opacity-50"
      >
        {entrando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
