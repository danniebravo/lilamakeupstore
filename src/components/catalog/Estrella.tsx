// Estrella de 4 puntas del logo: motivo gráfico de la marca, dibujado en SVG.
export default function Estrella({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`fill-current ${className}`}>
      <path d="M12 0C12.6 6.6 14.4 11.4 24 12C14.4 12.6 12.6 17.4 12 24C11.4 17.4 9.6 12.6 0 12C9.6 11.4 11.4 6.6 12 0Z" />
    </svg>
  );
}
