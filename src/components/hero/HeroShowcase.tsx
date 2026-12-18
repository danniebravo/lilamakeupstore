"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  CAJA,
  DURACION_BARRIDO,
  MARCO,
  PIEZAS_CORNER,
  PIEZAS_ITEMS,
  SOMBRAS,
  cover,
  formatoCOP,
  type Caja,
  type HeroItem,
  type Pieza,
} from "./hero-data";
import "./hero-showcase.css";

type Props = {
  items: HeroItem[];
  onAgregar: (id: string, origen: DOMRect) => void;
  whatsappHref: (id: string) => string;
};

type Metricas = { tintas: number[]; cap: number; A: number; D: number };

const AUTOPLAY_MS = 5000;
const PAUSA_INTERACCION_MS = 6000;
const MOVIL = "(max-width: 820px), (orientation: portrait)";
const REDUCIR = "(prefers-reduced-motion: reduce)";
const EASE = "cubic-bezier(0.2, 0.7, 0.1, 1)";
const EASE_INTRO = "cubic-bezier(0.22, 0.8, 0.3, 1)";
const RETRASOS_UI = [250, 330, 410, 490, 570, 650];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);
const reducido = () => window.matchMedia(REDUCIR).matches;
const url = (src: string) => `url("${src}")`;

// Variables que lee .hero-crop: el recorte de la celda de la hoja 2x2.
function crop(hoja: string, b: Caja, w: number): CSSProperties {
  return { "--hoja": hoja, "--bx": b.x, "--by": b.y, "--bw": b.w, "--bh": b.h, "--w": w } as CSSProperties;
}

const ESTRELLA = "M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z";
// Anexo B: profundidad del paralaje del mouse (--d) y factor de entrada del barrido (f).
const CAPA = { palabra: { f: 0.4, d: 14 }, sombras: { f: 0.3, d: 0 }, caja: { f: 0.15, d: 0 }, items: { f: 0.55, d: 10 }, corner: { f: 0.75, d: 18 } };
const capaStyle = (c: { f: number; d: number }) => ({ "--f": c.f, "--d": c.d }) as CSSProperties;

export function HeroShowcase({ items, onAgregar, whatsappHref }: Props) {
  const n = items.length;
  const raiz = useRef<HTMLElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const riel = useRef<HTMLDivElement>(null);
  const pildora = useRef<HTMLSpanElement>(null);
  const pildoraX = useRef<number | null>(null);
  const metricas = useRef<Metricas | null>(null);
  const idxRef = useRef(0); // diapositiva visible (data-estado activo)
  const barrido = useRef<{ t: number; dir: number; de: number } | null>(null);
  const cola = useRef<{ t: number; dir: number } | null>(null);
  const rafId = useRef(0);
  const txtTimer = useRef(0);
  const toastTimer = useRef(0);
  const salidas = useRef<Animation[]>([]);
  const interRef = useRef(0);
  const primera = useRef(true);
  const introHecha = useRef(false);
  const toque = useRef<{ x: number; y: number } | null>(null);

  const [idx, setIdx] = useState(0); // diapositiva activa
  const [txt, setTxt] = useState(0); // textos y selector (cambian a mitad del barrido)
  const [live, setLive] = useState<"off" | "polite">("off"); // anuncia solo cambios del usuario
  const [listo, setListo] = useState(false);
  const [verTodas, setVerTodas] = useState(false);
  const [movil, setMovil] = useState(false);
  const [redu, setRedu] = useState(false);
  const [pausa, setPausa] = useState(false);
  const [hover, setHover] = useState(false);
  const [foco, setFoco] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [toast, setToast] = useState(false);

  // Palabra gigante: tamaño y letter-spacing del anexo B, con las métricas medidas de Fraunces.
  function ajustar() {
    const root = raiz.current;
    const M = metricas.current;
    if (!root || !M) return;
    const frame = root.querySelector<HTMLElement>(".hero-frame");
    if (!frame) return;
    const u = frame.getBoundingClientRect().width / MARCO.w;
    const mov = window.matchMedia(MOVIL).matches;
    const visible = Math.min(MARCO.w, root.clientWidth / u);
    const objetivo = mov ? 0.92 * visible : 1400;
    const limite = mov ? objetivo : 1330;
    slides.current.forEach((s, i) => {
      const w = s?.querySelector<HTMLElement>(".hero-word");
      if (!w) return;
      const ink100 = M.tintas[i];
      const letras = items[i].palabra.length;
      let F = 445;
      let ls = 0.005;
      if ((ink100 / 100) * 445 > limite) {
        ls = -0.035;
        F = Math.min(445, objetivo / (ink100 / 100 + (letras - 1) * ls));
      }
      // baseline = 403.5 + capH·F/2; top = baseline − ascent·F con line-height 1 (media interlinea incluida)
      const top = 403.5 + (F * (M.cap - 1 - M.A + M.D)) / 2;
      w.style.fontSize = `calc(var(--u) * ${F})`;
      w.style.letterSpacing = `${ls}em`;
      w.style.top = `calc(var(--u) * ${top})`;
    });
  }

  function acabar(t: number) {
    cancelAnimationFrame(rafId.current);
    clearTimeout(txtTimer.current);
    const b = barrido.current;
    if (b) {
      const de = slides.current[b.de];
      if (de) {
        de.style.clipPath = "";
        de.style.transform = "";
      }
    }
    const to = slides.current[t];
    if (to) {
      to.style.removeProperty("--ex");
      to.dataset.estado = "activo";
    }
    salidas.current.forEach((a) => a.cancel());
    salidas.current = [];
    idxRef.current = t;
    barrido.current = null;
    setIdx(t);
    setTxt(t);
    const c = cola.current;
    cola.current = null;
    if (c) irA(c.t, c.dir);
  }

  // Barrido: la diapositiva saliente (A) se recorta; la entrante (B) queda debajo y entra con su paralaje.
  function irA(t: number, dir: number) {
    if (barrido.current) {
      cola.current = { t, dir };
      return;
    }
    if (t === idxRef.current) return;
    const de = idxRef.current;
    barrido.current = { t, dir, de };
    const from = slides.current[de];
    const to = slides.current[t];
    const root = raiz.current;
    if (!from || !to || !root) return;
    root.dataset.tema = items[t].tema;

    if (reducido()) {
      acabar(t);
      return;
    }

    to.dataset.estado = "entra";
    to.style.setProperty("--ex", String(dir * MARCO.w));
    to.querySelectorAll<HTMLElement>(".hero-letra").forEach((el, i) =>
      el.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
        duration: 820,
        delay: i * 34,
        easing: EASE,
        fill: "backwards",
      }),
    );
    salidas.current = Array.from(root.querySelectorAll<HTMLElement>("[data-txt]")).map((el) =>
      el.animate(
        [
          { transform: "translateY(0)", opacity: 1 },
          { transform: "translateY(calc(var(--u) * -40))", opacity: 0 },
        ],
        { duration: 260, easing: "ease-in", fill: "forwards" },
      ),
    );
    clearTimeout(txtTimer.current);
    txtTimer.current = window.setTimeout(() => setTxt(t), 260);

    const t0 = performance.now();
    const frame = (now: number) => {
      const p = clamp((now - t0) / DURACION_BARRIDO, 0, 1);
      const c = cover(p);
      const k = easeOutQuad(clamp((p - 0.5) / 0.42, 0, 1));
      from.style.clipPath = dir > 0 ? `inset(0 ${c * 100}% 0 0)` : `inset(0 0 0 ${c * 100}%)`;
      from.style.transform = `translateX(calc(var(--u) * ${-dir * c * 0.14 * MARCO.w}))`;
      to.style.setProperty("--ex", String(dir * (1 - k) * MARCO.w));
      if (p < 1) rafId.current = requestAnimationFrame(frame);
      else acabar(t);
    };
    rafId.current = requestAnimationFrame(frame);
  }

  // Siguiente/anterior desde la última posición pedida (la cola cuenta).
  function paso(dir: number) {
    const base = barrido.current ? (cola.current?.t ?? barrido.current.t) : idxRef.current;
    irA((base + dir + n) % n, dir);
  }
  function usuario(dir: number) {
    interRef.current = Date.now() + PAUSA_INTERACCION_MS;
    setLive("polite");
    paso(dir);
  }
  function manual(k: number) {
    interRef.current = Date.now() + PAUSA_INTERACCION_MS;
    setLive("polite");
    const base = barrido.current ? (cola.current?.t ?? barrido.current.t) : idxRef.current;
    if (k !== base) irA(k, k > base ? 1 : -1);
  }

  function celebrar() {
    setToast(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(false), 2200);
  }

  // Vuelo de una copia de la cajita hasta #bag-button; onAgregar se llama al aterrizar.
  function agregar(it: HeroItem) {
    interRef.current = Date.now() + PAUSA_INTERACCION_MS;
    const cajaEl = slides.current[idxRef.current]?.querySelector<HTMLElement>("[data-caja] .hero-crop");
    const bolsa = document.getElementById("bag-button");
    const r = cajaEl?.getBoundingClientRect() ?? new DOMRect();
    if (!cajaEl || !bolsa || reducido()) {
      onAgregar(it.id, r);
      celebrar();
      return;
    }
    const cs = getComputedStyle(cajaEl);
    const clon = document.createElement("div");
    Object.assign(clon.style, {
      position: "fixed",
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      backgroundImage: cs.backgroundImage,
      backgroundSize: cs.backgroundSize,
      backgroundPosition: cs.backgroundPosition,
      backgroundRepeat: "no-repeat",
      pointerEvents: "none",
      zIndex: "60",
    });
    document.body.appendChild(clon);
    const b = bolsa.getBoundingClientRect();
    const p0 = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const p2 = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    const p1 = { x: (p0.x + p2.x) / 2, y: Math.min(p0.y, p2.y) - 160 };
    const frames = Array.from({ length: 13 }, (_, k) => {
      const t = k / 12;
      const x = (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
      const y = (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;
      return { transform: `translate(${x - p0.x}px, ${y - p0.y}px) scale(${1 - 0.8 * t})` };
    });
    clon.animate(frames, { duration: 950, easing: "linear", fill: "forwards" }).onfinish = () => {
      clon.remove();
      bolsa.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 360 });
      onAgregar(it.id, r);
      celebrar();
    };
  }

  // Solo la altura del header: la escala u la resuelve el CSS desde el primer pintado.
  useLayoutEffect(() => {
    const root = raiz.current;
    if (!root) return;
    const medir = () => {
      root.style.setProperty("--cab", `${root.getBoundingClientRect().top + window.scrollY}px`);
      ajustar();
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(root);
    ro.observe(document.body);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movil]);

  // Media queries en estado, para la ventana del selector y el autoplay.
  useEffect(() => {
    const mR = window.matchMedia(REDUCIR);
    const mM = window.matchMedia(MOVIL);
    const sync = () => {
      setRedu(mR.matches);
      setMovil(mM.matches);
    };
    sync();
    mR.addEventListener("change", sync);
    mM.addEventListener("change", sync);
    return () => {
      mR.removeEventListener("change", sync);
      mM.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const f = () => setOculta(document.hidden);
    document.addEventListener("visibilitychange", f);
    return () => document.removeEventListener("visibilitychange", f);
  }, []);

  // Las fuentes y la primera hoja deciden cuándo arranca la intro (failsafe a 3 s).
  useEffect(() => {
    if (reducido()) {
      setListo(true);
      return;
    }
    const failsafe = window.setTimeout(() => setListo(true), 3000);
    const img = new Image();
    img.fetchPriority = "high";
    img.src = items[0].hojaUrl;
    Promise.all([document.fonts.ready, img.decode().catch(() => undefined)]).then(() => setListo(true));
    return () => clearTimeout(failsafe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Las hojas restantes se cargan en tiempo libre, después de la intro.
  useEffect(() => {
    if (!listo) return;
    const cb = () => setVerTodas(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(cb);
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(cb, 1000);
    return () => clearTimeout(id);
  }, [listo]);

  // Métricas de Fraunces 900 una vez: ancho de tinta de cada palabra a 100 px y capHeight/ascent/descent.
  useEffect(() => {
    document.fonts.ready.then(() => {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-fraunces").trim();
      ctx.font = `900 100px ${fam || "serif"}`;
      const H = ctx.measureText("H");
      metricas.current = {
        tintas: items.map((it) => {
          const m = ctx.measureText(it.palabra);
          return m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        }),
        cap: H.actualBoundingBoxAscent / 100,
        A: H.fontBoundingBoxAscent / 100,
        D: H.fontBoundingBoxDescent / 100,
      };
      ajustar();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  // Intro (anexo C): capas desde +f·1440u, letras que suben, UI escalonada; luego el bob de las piezas.
  useEffect(() => {
    if (!listo || introHecha.current) return;
    introHecha.current = true;
    const root = raiz.current;
    const s0 = slides.current[0];
    if (!root || !s0 || reducido()) return;
    s0.querySelectorAll<HTMLElement>(".hero-letra").forEach((el, i) =>
      el.animate([{ transform: "translateY(105%)" }, { transform: "none" }], {
        duration: 820,
        delay: i * 34,
        easing: EASE,
        fill: "backwards",
      }),
    );
    s0.querySelectorAll<HTMLElement>("[data-f]").forEach((el) => {
      const f = Number(el.dataset.f);
      el.animate([{ transform: `translateX(calc(var(--u) * ${f * MARCO.w}))` }, { transform: "none" }], {
        duration: 900,
        easing: EASE_INTRO,
        fill: "backwards",
      });
    });
    root.querySelectorAll<HTMLElement>("[data-ui]").forEach((el, i) =>
      el.animate(
        [
          { opacity: 0, transform: "translateY(calc(var(--u) * 14))" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 1000, delay: RETRASOS_UI[Math.min(i, RETRASOS_UI.length - 1)], easing: "ease-out", fill: "backwards" },
      ),
    );
    root.querySelectorAll<HTMLElement>(".hero-bob").forEach((el) => {
      const r = Number(el.dataset.rot);
      const d = 3200 + Math.random() * 1800;
      el.animate(
        [
          { transform: `translateY(calc(var(--u) * -7)) rotate(${r - 3}deg)` },
          { transform: `translateY(calc(var(--u) * 7)) rotate(${r + 3}deg)` },
        ],
        { duration: d, delay: -Math.random() * 4000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
      );
    });
  }, [listo]);

  // Paralaje con el mouse (sección 7): solo con puntero fino y sin movimiento reducido.
  useEffect(() => {
    if (!listo || reducido() || !window.matchMedia("(pointer: fine)").matches) return;
    const root = raiz.current;
    if (!root) return;
    let tx = 0, ty = 0, mx = 0, my = 0;
    let corriendo = false;
    let rafParal = 0;
    // El bucle se detiene al llegar al reposo y vuelve con el siguiente pointermove.
    const frame = () => {
      mx += (tx - mx) * 0.07;
      my += (ty - my) * 0.07;
      root.style.setProperty("--mx", mx.toFixed(4));
      root.style.setProperty("--my", my.toFixed(4));
      if (Math.abs(tx - mx) < 0.001 && Math.abs(ty - my) < 0.001) corriendo = false;
      else rafParal = requestAnimationFrame(frame);
    };
    const onMove = (e: globalThis.PointerEvent) => {
      const r = root.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!corriendo) {
        corriendo = true;
        rafParal = requestAnimationFrame(frame);
      }
    };
    root.addEventListener("pointermove", onMove);
    return () => {
      root.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafParal);
    };
  }, [listo]);

  // Texto del panel: sale por arriba (260 ms) y entra desde abajo (420 ms) al cambiar.
  useLayoutEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    salidas.current.forEach((a) => a.cancel());
    salidas.current = [];
    if (reducido()) return;
    raiz.current?.querySelectorAll<HTMLElement>("[data-txt]").forEach((el) =>
      el.animate(
        [
          { transform: "translateY(calc(var(--u) * 40))", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 420, easing: EASE },
      ),
    );
  }, [txt]);

  // Pill "Elegir": se desliza hasta la miniatura activa en 750 ms.
  const visibles = movil ? 3 : 5;
  const ini = clamp(txt - Math.floor(visibles / 2), 0, Math.max(0, n - visibles));
  useLayoutEffect(() => {
    const pil = pildora.current;
    const btn = riel.current?.querySelector<HTMLElement>("[aria-current]");
    if (!pil || !btn) return;
    const x = btn.offsetLeft + btn.offsetWidth / 2 - pil.offsetWidth / 2;
    const prev = pildoraX.current ?? x;
    if (prev !== x && !reducido()) {
      pil.animate([{ transform: `translateX(${prev}px)` }, { transform: `translateX(${x}px)` }], {
        duration: 750,
        easing: "cubic-bezier(0.45, 0, 0.25, 1)",
      });
    }
    pil.style.transform = `translateX(${x}px)`;
    pildoraX.current = x;
  }, [txt, ini, movil]);

  // Autoplay cada 5 s; se pausa con hover de ratón, foco por teclado, pestaña oculta, interacción o botón.
  const reproduciendo = listo && n > 1 && !redu && !pausa && !hover && !foco && !oculta;
  useEffect(() => {
    if (!reproduciendo) return;
    const id = window.setInterval(() => {
      if (Date.now() < interRef.current) return;
      setLive("off");
      paso(1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reproduciendo]);

  // Al desmontar: nada de timers ni frames pendientes.
  useEffect(
    () => () => {
      cancelAnimationFrame(rafId.current);
      clearTimeout(txtTimer.current);
      clearTimeout(toastTimer.current);
    },
    [],
  );

  if (n === 0) return null;
  const it = items[txt];
  const ventana = Array.from({ length: Math.min(visibles, n) }, (_, j) => ini + j);
  const fraseAviso = it.precio == null ? it.nombre : `${it.nombre}, ${formatoCOP.format(it.precio)}`;

  function pieza(p: Pieza, k: number, hoja: string, bboxes: HeroItem["bboxes"]) {
    return (
      <div
        key={k}
        className={`hero-pieza${p.borrosa ? " hero-borrosa" : ""}`}
        style={{ left: `calc(var(--u) * ${p.x})`, top: `calc(var(--u) * ${p.y})` }}
      >
        <div className="hero-bob" data-rot={p.rot}>
          <div className="hero-crop" style={crop(hoja, bboxes[p.celda], p.w)} />
        </div>
      </div>
    );
  }

  return (
    <section
      ref={raiz}
      className="hero-showcase"
      aria-roledescription="carrusel"
      aria-label="Cajitas de navidad"
      data-tema={it.tema}
      data-listo={listo ? "" : undefined}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") usuario(1);
        if (e.key === "ArrowLeft") usuario(-1);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHover(false);
      }}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setFoco(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFoco(false);
      }}
    >
      <div
        className="hero-stage"
        onPointerDown={(e) => {
          toque.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const o = toque.current;
          toque.current = null;
          if (!o) return;
          const dx = e.clientX - o.x;
          const dy = e.clientY - o.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) usuario(dx < 0 ? 1 : -1);
        }}
      >
        <div className="hero-frame">
          {items.map((s, i) => {
            const cargada = i === 0 || verTodas;
            const hoja = cargada ? url(s.hojaUrl) : "none";
            return (
              <div
                key={s.id}
                ref={(el) => {
                  slides.current[i] = el;
                }}
                className="hero-slide"
                data-estado={i === idx ? "activo" : undefined}
                aria-hidden={i !== idx}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={`${i + 1} de ${n}: ${s.nombre}`}
              >
                <div className="hero-layer hero-palabra" data-f={CAPA.palabra.f} style={capaStyle(CAPA.palabra)} aria-hidden="true">
                  <p className="hero-word">
                    {[...s.palabra].map((c, k) => (
                      <span key={k} className="hero-ch">
                        <span className="hero-letra">{c === " " ? " " : c}</span>
                      </span>
                    ))}
                  </p>
                </div>
                <div className="hero-layer" data-f={CAPA.sombras.f} style={capaStyle(CAPA.sombras)}>
                  {SOMBRAS.map((sh, k) => (
                    <div
                      key={k}
                      className="hero-sombra"
                      style={{
                        left: `calc(var(--u) * ${sh.x - sh.w / 2})`,
                        top: `calc(var(--u) * ${sh.y - sh.h / 2})`,
                        width: `calc(var(--u) * ${sh.w})`,
                        height: `calc(var(--u) * ${sh.h})`,
                      }}
                    />
                  ))}
                </div>
                <div className="hero-layer" data-f={CAPA.items.f} style={capaStyle(CAPA.items)}>
                  {PIEZAS_ITEMS.map((p, k) => pieza(p, k, hoja, s.bboxes))}
                </div>
                <div className="hero-layer" data-f={CAPA.caja.f} style={capaStyle(CAPA.caja)}>
                  <div className="hero-caja-intro">
                    <div className="hero-caja" data-caja>
                      <div className="hero-crop" style={crop(hoja, s.bboxes[0], CAJA.w)} />
                    </div>
                  </div>
                </div>
                <div className="hero-layer" data-f={CAPA.corner.f} style={capaStyle(CAPA.corner)}>
                  {PIEZAS_CORNER.map((p, k) => pieza(p, k, hoja, s.bboxes))}
                </div>
              </div>
            );
          })}
        </div>
        {it.stock === 0 ? (
          <p className="hero-urg" data-ui data-txt>
            Agotada
          </p>
        ) : it.stock <= 5 ? (
          <p className="hero-urg" data-ui data-txt>
            Quedan {it.stock}
          </p>
        ) : null}
      </div>

      <div className="hero-ui">
        <div className="hero-franja">
          <aside className="hero-panel" data-ui data-txt>
            <span className="hero-estrella" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <path d={ESTRELLA} />
              </svg>
              <b>{String(txt + 1).padStart(2, "0")}</b>
            </span>
            <div>
              <h1 className="hero-panel-nombre">{it.nombre}</h1>
              <p className="hero-edicion">Edición navidad · {it.incluye.length} productos</p>
            </div>
          </aside>

          <div className="hero-compra" data-ui data-txt>
            <p className="hero-precio">{it.precio == null ? "Precio por WhatsApp" : formatoCOP.format(it.precio)}</p>
            {it.stock === 0 || it.precio == null ? (
              <a className="hero-cta" href={whatsappHref(it.id)} target="_blank" rel="noopener noreferrer">
                {it.stock === 0 ? "Avísame por WhatsApp" : "Pregunta por WhatsApp"}
              </a>
            ) : (
              <button type="button" className="hero-cta" onClick={() => agregar(it)}>
                <span className="hero-cta-roll">
                  <span className="hero-cta-tira">
                    <span>Agregar a la bolsa</span>
                    <span aria-hidden="true">Agregar a la bolsa</span>
                  </span>
                </span>
              </button>
            )}
            <a className="hero-ver link-grow" href={`/cajitas#${it.id}`}>
              Ver cajita
            </a>
          </div>

          <div className="hero-selector" data-ui>
            <button type="button" className="hero-flecha" aria-label="Cajita anterior" onClick={() => usuario(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            <div className="hero-riel" ref={riel}>
              <span className="hero-pildora" ref={pildora} aria-hidden="true">
                Elegir
              </span>
              {ventana.map((k) => (
                <button
                  key={items[k].id}
                  type="button"
                  className="hero-miniatura"
                  aria-label={`Ver ${items[k].nombre}`}
                  aria-current={k === txt ? "true" : undefined}
                  onClick={() => manual(k)}
                >
                  <div style={{ "--u": "1px" } as CSSProperties}>
                    <div className="hero-crop" style={crop(url(items[k].hojaUrl), items[k].bboxes[0], movil ? 28 : 36)} />
                  </div>
                </button>
              ))}
            </div>
            <button type="button" className="hero-flecha" aria-label="Cajita siguiente" onClick={() => usuario(1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
            {!redu && (
              <button
                type="button"
                className="hero-pausa"
                aria-label={pausa ? "Reanudar carrusel" : "Pausar carrusel"}
                onClick={() => setPausa((p) => !p)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  {pausa ? (
                    <path d="M7 5l12 7-12 7z" fill="currentColor" />
                  ) : (
                    <path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" />
                  )}
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="hero-incluye-bloque" data-ui data-txt>
          <p className="hero-label">Incluye</p>
          <ul className="hero-incluye">
            {it.incluye.map((x) => (
              <li key={x.itemIndex}>
                <div style={{ "--u": "1px" } as CSSProperties}>
                  <div className="hero-crop" style={crop(url(it.hojaUrl), it.bboxes[x.itemIndex], 52)} />
                </div>
                <span>
                  <b>{x.nombre}</b>
                  <small>{x.tono}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="hero-desc" data-ui data-txt>
          {it.descripcion}
        </p>
      </div>

      {toast && (
        <p className="hero-toast" role="status">
          Cajita agregada
        </p>
      )}
      <p className="sr-only" aria-live={live}>
        {fraseAviso}
      </p>
    </section>
  );
}
