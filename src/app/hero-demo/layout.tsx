import { notFound } from "next/navigation";

// La demo trae precios inventados: no existe en producción.
export default function HeroDemoLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
