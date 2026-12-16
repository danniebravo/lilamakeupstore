"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartLine = { key: string; id: string; slug: string; nombre: string; precio: number; tono?: string; qty: number };
type Item = Omit<CartLine, "key" | "qty">;

type CartCtx = {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  add: (item: Item, qty?: number) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  openBag: () => void;
  closeBag: () => void;
};

const STORAGE_KEY = "lila-bolsa";
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [aviso, setAviso] = useState(""); // región en vivo: anuncia lo agregado desde cualquier tarjeta

  // localStorage solo existe en el navegador: se lee después del montaje para no romper el SSR
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setLines(saved.filter((l) => typeof l?.key === "string" && l.qty > 0));
    } catch {
      // datos corruptos o almacenamiento bloqueado: la bolsa arranca vacía
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // almacenamiento lleno o bloqueado: la bolsa sigue funcionando en memoria
    }
  }, [lines, ready]);

  const add = useCallback((item: Item, qty = 1) => {
    const key = `${item.id}|${item.tono ?? ""}`;
    setLines((prev) =>
      prev.some((l) => l.key === key)
        ? prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
        : [...prev, { ...item, key, qty }],
    );
    setAviso(`${item.nombre}${item.tono ? ` (tono ${item.tono})` : ""} agregado a la bolsa`);
    window.dispatchEvent(new CustomEvent("lila:bag-added"));
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setLines((prev) => prev.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.floor(qty)) } : l))),
    [],
  );
  const clear = useCallback(() => setLines([]), []);
  const openBag = useCallback(() => setOpen(true), []);
  const closeBag = useCallback(() => setOpen(false), []);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      count: lines.reduce((s, l) => s + l.qty, 0),
      total: lines.reduce((s, l) => s + l.precio * l.qty, 0),
      open,
      add,
      remove,
      setQty,
      clear,
      openBag,
      closeBag,
    }),
    [lines, open, add, remove, setQty, clear, openBag, closeBag],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <p aria-live="polite" className="sr-only">
        {aviso}
      </p>
    </Ctx.Provider>
  );
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
