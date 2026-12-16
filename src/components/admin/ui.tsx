import type { ButtonHTMLAttributes, ReactNode } from "react";

export const inputCls =
  "h-12 w-full rounded-xl border border-malva/50 bg-white px-4 text-base text-vino placeholder:text-vino/40 focus:border-vino focus:outline-none focus:ring-2 focus:ring-malva/40";

export function mensajeError(e: unknown) {
  return e instanceof Error ? e.message : "Algo salió mal. Inténtalo de nuevo.";
}

export function Campo({ label, ayuda, children }: { label: string; ayuda?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {ayuda && <span className="text-sm text-vino/70">{ayuda}</span>}
    </label>
  );
}

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-malva/40 bg-white/60 p-4">
      <h2 className="font-display text-2xl leading-tight">{titulo}</h2>
      {children}
    </section>
  );
}

type Variante = "principal" | "secundario" | "peligro";

export function Boton({
  variante = "principal",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  const base =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-base font-medium transition disabled:opacity-50";
  const estilo: Record<Variante, string> = {
    principal: "bg-vino text-fondo",
    secundario: "border-2 border-vino bg-white/60 text-vino",
    peligro: "border-2 border-vino/60 bg-transparent text-vino",
  };
  return <button type="button" className={`${base} ${estilo[variante]} ${className}`} {...props} />;
}

export function Interruptor({
  checked,
  onChange,
  etiquetaOn,
  etiquetaOff,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  etiquetaOn: string;
  etiquetaOff: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 items-center gap-3 rounded-full pr-3 disabled:opacity-50"
    >
      <span className={`relative inline-flex h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-vino" : "bg-zinc-400"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white transition ${checked ? "left-[22px]" : "left-0.5"}`} />
      </span>
      <span className="text-base font-medium">{checked ? etiquetaOn : etiquetaOff}</span>
    </button>
  );
}

export function Aviso({ tipo, children }: { tipo: "error" | "ok" | "info"; children: ReactNode }) {
  const estilo = {
    error: "border-vino bg-vino text-fondo",
    ok: "border-malva bg-white text-vino",
    info: "border-malva/60 bg-white/70 text-vino",
  }[tipo];
  return (
    <p role={tipo === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-base ${estilo}`}>
      {children}
    </p>
  );
}
