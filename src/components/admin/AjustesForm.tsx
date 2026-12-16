"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Settings } from "@/lib/types";
import { guardarAjustes, obtenerAjustes } from "@/lib/admin/db";
import { Aviso, Campo, Seccion, inputCls, mensajeError } from "@/components/admin/ui";

type B = {
  whatsapp: string;
  nequi: string;
  anuncio: string;
  entregas: string;
  horario: string;
  nosotrosTitulo: string;
  nosotrosTexto: string;
};

const VACIO: B = { whatsapp: "", nequi: "", anuncio: "", entregas: "", horario: "", nosotrosTitulo: "", nosotrosTexto: "" };

export default function AjustesForm() {
  const [b, setB] = useState<B | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "error" | "ok"; texto: string } | null>(null);

  useEffect(() => {
    obtenerAjustes()
      .then((s: Settings) =>
        setB({
          whatsapp: s.whatsapp,
          nequi: s.nequi,
          anuncio: s.anuncio ?? "",
          entregas: s.entregas ?? "",
          horario: s.horario ?? "",
          nosotrosTitulo: String(s.nosotros?.titulo ?? ""),
          nosotrosTexto: String(s.nosotros?.texto ?? ""),
        }),
      )
      .catch((e) => setMsg({ tipo: "error", texto: mensajeError(e) }));
  }, []);

  if (!b) return msg ? <Aviso tipo="error">{msg.texto}</Aviso> : <p className="py-10 text-center">Cargando ajustes…</p>;

  const set = (cambios: Partial<B>) => setB({ ...b, ...cambios });

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (!/^57\d{10}$/.test(b!.whatsapp.trim())) {
      return setMsg({ tipo: "error", texto: "El WhatsApp debe empezar por 57 y tener 12 números, sin espacios (ej. 573124477123)." });
    }
    if (!/^\d{10}$/.test(b!.nequi.trim())) {
      return setMsg({ tipo: "error", texto: "El número de Nequi debe tener 10 números." });
    }
    setGuardando(true);
    setMsg(null);
    try {
      await guardarAjustes({
        whatsapp: b!.whatsapp.trim(),
        nequi: b!.nequi.trim(),
        anuncio: b!.anuncio.trim() || null,
        entregas: b!.entregas.trim() || null,
        horario: b!.horario.trim() || null,
        nosotros: { titulo: b!.nosotrosTitulo.trim(), texto: b!.nosotrosTexto.trim() },
      });
      setMsg({ tipo: "ok", texto: "Ajustes guardados." });
    } catch (err) {
      setMsg({ tipo: "error", texto: mensajeError(err) });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="flex flex-col gap-5 pb-4">
      <h1 className="font-display text-3xl leading-tight">Ajustes</h1>
      {msg && <Aviso tipo={msg.tipo}>{msg.texto}</Aviso>}

      <Seccion titulo="Contacto y pagos">
        <Campo label="WhatsApp para pedidos" ayuda="Con el 57 delante, sin espacios. Ej. 573124477123.">
          <input inputMode="numeric" className={inputCls} value={b.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} />
        </Campo>
        <Campo label="Número de Nequi" ayuda="10 números.">
          <input inputMode="numeric" className={inputCls} value={b.nequi} onChange={(e) => set({ nequi: e.target.value })} />
        </Campo>
        <Campo label="Horario de atención">
          <input className={inputCls} value={b.horario} onChange={(e) => set({ horario: e.target.value })} />
        </Campo>
      </Seccion>

      <Seccion titulo="Textos de la tienda">
        <Campo label="Barra de anuncio" ayuda="Aparece arriba de la tienda. Déjala vacía para ocultarla.">
          <input className={inputCls} value={b.anuncio} onChange={(e) => set({ anuncio: e.target.value })} />
        </Campo>
        <Campo label="Entregas" ayuda="Zonas y costo de envío.">
          <textarea rows={3} className={`${inputCls} h-auto py-3`} value={b.entregas} onChange={(e) => set({ entregas: e.target.value })} />
        </Campo>
      </Seccion>

      <Seccion titulo="Sobre nosotros">
        <Campo label="Título">
          <input className={inputCls} value={b.nosotrosTitulo} onChange={(e) => set({ nosotrosTitulo: e.target.value })} />
        </Campo>
        <Campo label="Texto">
          <textarea rows={5} className={`${inputCls} h-auto py-3`} value={b.nosotrosTexto} onChange={(e) => set({ nosotrosTexto: e.target.value })} />
        </Campo>
      </Seccion>

      <button
        type="submit"
        disabled={guardando}
        className="min-h-14 rounded-full bg-vino px-5 py-3 text-lg font-medium text-fondo disabled:opacity-50"
      >
        {guardando ? "Guardando…" : "Guardar ajustes"}
      </button>
    </form>
  );
}
