import Estrella from "./Estrella";

// Sin fotos (imagenes=[]) se muestra el placeholder de marca, nunca una imagen rota.
export default function ProductImage({ src, alt, className = "" }: { src?: string | null; alt: string; className?: string }) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  return (
    <div aria-hidden="true" className={`flex h-full w-full items-center justify-center bg-fondo ring-1 ring-inset ring-empolvado/50 ${className}`}>
      <Estrella className="h-14 w-14 text-malva/70" />
    </div>
  );
}
