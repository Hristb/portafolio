"use client";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import ExperienceTimeline, { EXPERIENCE } from "./ExperienceTimeline";

// Categoría de cada herramienta, para mostrarlas ordenadas.
const CATEGORY_ORDER = [
  "Backend",
  "Arquitectura",
  "Frontend",
  "Datos",
  "Cloud & DevOps",
  "Calidad",
  "IA y metodología",
  "Otros",
] as const;

const CATEGORY_OF: Record<string, (typeof CATEGORY_ORDER)[number]> = {
  Java: "Backend",
  "Java 17": "Backend",
  Quarkus: "Backend",
  "Spring Boot": "Backend",
  "Spring Security": "Backend",
  "Node.js": "Backend",
  "Batch Processing": "Backend",
  BIAN: "Arquitectura",
  "REST APIs": "Arquitectura",
  Angular: "Frontend",
  Oracle: "Datos",
  MySQL: "Datos",
  SQL: "Datos",
  "Azure ADF": "Cloud & DevOps",
  "Azure Functions": "Cloud & DevOps",
  "ELK Stack": "Cloud & DevOps",
  SonarCloud: "Cloud & DevOps",
  JUnit: "Calidad",
  "GitHub Copilot": "IA y metodología",
  SDD: "IA y metodología",
};

function groupTech(techs: string[]) {
  const groups = new Map<string, string[]>();
  for (const t of techs) {
    const cat = CATEGORY_OF[t] ?? "Otros";
    groups.set(cat, [...(groups.get(cat) ?? []), t]);
  }
  return CATEGORY_ORDER.filter((c) => groups.has(c)).map((c) => ({
    category: c,
    items: groups.get(c)!,
  }));
}

// ───────────────────────── Radar de skills ─────────────────────────
// Ejes del radar. El valor de cada eje (0–5) mide la COMPLEJIDAD de los
// proyectos en los que se usó, no la cantidad de herramientas.
const AXES = [
  { key: "backend", label: "Backend", full: "Backend" },
  { key: "cloud", label: "Cloud & DevOps", full: "Cloud y DevOps" },
  { key: "datos", label: "Datos", full: "Bases de datos" },
  { key: "arq", label: "Arquitectura", full: "Arquitectura y buenas prácticas" },
  { key: "frontend", label: "Frontend", full: "Frontend" },
] as const;

type AxisKey = (typeof AXES)[number]["key"];

// Herramienta → eje al que pertenece
const AXIS_OF: Record<string, AxisKey> = {
  Java: "backend",
  "Java 17": "backend",
  Quarkus: "backend",
  "Spring Boot": "backend",
  "Spring Security": "backend",
  "Node.js": "backend",
  "Batch Processing": "backend",
  "REST APIs": "backend",
  "Azure ADF": "cloud",
  "Azure Functions": "cloud",
  "ELK Stack": "cloud",
  Oracle: "datos",
  MySQL: "datos",
  SQL: "datos",
  BIAN: "arq",
  JUnit: "arq",
  SonarCloud: "arq",
  SDD: "arq",
  "GitHub Copilot": "arq",
  Angular: "frontend",
};

// Escala de complejidad (lo que significa cada nivel)
const LEVELS: Record<number, string> = {
  1: "Apoyo en tareas puntuales.",
  2: "Funcionalidades dentro de sistemas ya diseñados.",
  3: "Servicios e integraciones completos, de punta a punta.",
  4: "Diseño de soluciones y decisiones técnicas en sistemas críticos.",
  5: "Arquitectura y criterio técnico sobre varios sistemas a la vez.",
};

// Puntaje por empresa (0–5). Son estimaciones iniciales basadas en los
// proyectos de cada empresa — ajústalas con tu propio criterio.
const SCORES: Record<string, Record<AxisKey, number>> = {
  "Indra · MiBanco": { backend: 5, cloud: 4, datos: 3, arq: 4, frontend: 3 },
  Canvia: { backend: 3, cloud: 1, datos: 3, arq: 2, frontend: 1 },
  "GLOBAL HITSS": { backend: 3, cloud: 1, datos: 3, arq: 2, frontend: 1 },
  "REVSA – Credivargas": { backend: 2, cloud: 1, datos: 2, arq: 2, frontend: 3 },
};

const ALL_SCORES: Record<AxisKey, number> = AXES.reduce(
  (acc, a) => ({
    ...acc,
    [a.key]: Math.max(...Object.values(SCORES).map((s) => s[a.key])),
  }),
  {} as Record<AxisKey, number>
);

const CX = 220;
const CY = 146;
const R = 96;
const N = AXES.length;

const angle = (i: number) => ((-90 + (360 / N) * i) * Math.PI) / 180;
const pt = (i: number, v: number) => ({
  x: CX + R * (v / 5) * Math.cos(angle(i)),
  y: CY + R * (v / 5) * Math.sin(angle(i)),
});
const polygon = (vals: number[]) =>
  vals.map((v, i) => `${pt(i, v).x.toFixed(1)},${pt(i, v).y.toFixed(1)}`).join(" ");

/** Sector (cuña) de un eje: centro → punto medio de arista → vértice → punto medio de arista. */
function wedge(i: number) {
  const v = pt(i, 5);
  const prev = pt((i + N - 1) % N, 5);
  const next = pt((i + 1) % N, 5);
  const m1 = { x: (v.x + prev.x) / 2, y: (v.y + prev.y) / 2 };
  const m2 = { x: (v.x + next.x) / 2, y: (v.y + next.y) / 2 };
  return `${CX},${CY} ${m1.x},${m1.y} ${v.x},${v.y} ${m2.x},${m2.y}`;
}

/** Anima suavemente los valores del radar (también al aparecer, desde el centro). */
function useTween(target: number[]) {
  const zeros = target.map(() => 0);
  const [vals, setVals] = useState(zeros);
  const ref = useRef(zeros);
  const key = target.join(",");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ref.current = target;
      setVals(target);
      return;
    }
    const from = ref.current;
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 600);
      const e = 1 - Math.pow(1 - k, 3);
      const next = target.map((v, i) => from[i] + (v - from[i]) * e);
      ref.current = next;
      setVals(next);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return vals;
}

interface RadarProps {
  values: number[];
  ghost: number[] | null;
  active: number;
  onSelect: (i: number) => void;
}

function Radar({ values, ghost, active, onSelect }: RadarProps) {
  const animated = useTween(values);
  const [hover, setHover] = useState<number | null>(null);
  const gid = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 440 272"
      role="group"
      aria-label="Gráfico de radar de skills por complejidad de proyectos"
      style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}
    >
      <defs>
        <radialGradient id={`fill-${gid}`} cx={CX} cy={CY} r={R} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.12" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.5" />
        </radialGradient>
      </defs>
      <style>{`
        @keyframes tray-pulse { 0% { r: 7; opacity: .35 } 100% { r: 15; opacity: 0 } }
        .tray-halo { animation: tray-pulse 1.8s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .tray-halo { animation: none; opacity: .2; } }
      `}</style>

      {/* Anillos (niveles 1–5): interiores punteados, exterior sólido */}
      {[1, 2, 3, 4, 5].map((lvl) => (
        <polygon
          key={lvl}
          points={polygon(Array(N).fill(lvl))}
          fill={lvl === 5 ? "var(--surface-alt)" : "none"}
          stroke="var(--edge)"
          strokeWidth={lvl === 5 ? 1.5 : 1}
          strokeDasharray={lvl === 5 ? undefined : "2 4"}
          strokeLinejoin="round"
        />
      ))}

      {/* Sector del eje activo / en hover */}
      {AXES.map((a, i) => {
        const on = i === active || i === hover;
        return (
          <polygon
            key={a.key}
            points={wedge(i)}
            fill="var(--accent)"
            opacity={on ? (i === active ? 0.14 : 0.07) : 0}
            style={{ transition: "opacity 0.25s" }}
          />
        );
      })}

      {/* Ejes */}
      {AXES.map((a, i) => {
        const end = pt(i, 5);
        return (
          <line
            key={a.key}
            x1={CX}
            y1={CY}
            x2={end.x}
            y2={end.y}
            stroke={i === active ? "var(--accent)" : "var(--edge)"}
            strokeWidth={i === active ? 1.6 : 1}
            style={{ transition: "stroke 0.25s" }}
          />
        );
      })}

      {/* Referencia: máximo entre todas las empresas */}
      {ghost && (
        <polygon
          points={polygon(ghost)}
          fill="none"
          stroke="var(--ink-light)"
          strokeWidth={1.2}
          strokeDasharray="4 4"
          strokeLinejoin="round"
          opacity={0.6}
        />
      )}

      {/* Área de la empresa seleccionada: degradado + brillo suave */}
      <polygon
        points={polygon(animated)}
        fill={`url(#fill-${gid})`}
        stroke="var(--accent)"
        strokeWidth={2.2}
        strokeLinejoin="round"
        style={{ filter: "drop-shadow(0 4px 10px color-mix(in srgb, var(--accent) 38%, transparent))" }}
      />

      {/* Vértices */}
      {animated.map((v, i) => {
        const p = pt(i, v);
        const isActive = i === active;
        return (
          <g key={AXES[i].key}>
            {isActive && <circle className="tray-halo" cx={p.x} cy={p.y} r={7} fill="var(--accent)" />}
            <circle
              cx={p.x}
              cy={p.y}
              r={isActive ? 5.5 : 3.8}
              fill={isActive ? "var(--accent)" : "var(--surface)"}
              stroke="var(--accent)"
              strokeWidth={2}
              style={{ transition: "r 0.2s" }}
            />
          </g>
        );
      })}

      {/* Etiquetas tipo píldora + zonas clicables */}
      {AXES.map((a, i) => {
        const end = pt(i, 5);
        const c = Math.cos(angle(i));
        const sn = Math.sin(angle(i));
        const lx = CX + (R + 20) * c;
        const ly = CY + (R + 20) * sn;
        const anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
        const dy = sn > 0.5 ? 12 : sn < -0.5 ? -4 : 4;
        const isActive = i === active;
        const w = a.label.length * 6.8 + 20;
        const rx = anchor === "start" ? lx - 10 : anchor === "end" ? lx + 10 - w : lx - w / 2;
        return (
          <g
            key={a.key}
            role="button"
            tabIndex={0}
            aria-pressed={isActive}
            aria-label={`${a.full}: ver herramientas`}
            onClick={() => onSelect(i)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(i);
              }
            }}
            style={{ cursor: "pointer", outline: "none" }}
          >
            <line
              x1={CX}
              y1={CY}
              x2={end.x}
              y2={end.y}
              stroke="transparent"
              strokeWidth={30}
              strokeLinecap="round"
            />
            <rect
              x={rx}
              y={ly + dy - 14}
              width={w}
              height={22}
              rx={11}
              fill={isActive ? "var(--accent)" : "var(--surface)"}
              stroke={isActive || hover === i ? "var(--accent)" : "var(--edge)"}
              style={{ transition: "fill 0.2s, stroke 0.2s" }}
            />
            <text
              x={anchor === "middle" ? lx : anchor === "start" ? rx + 10 : rx + w - 10}
              y={ly + dy}
              textAnchor={anchor}
              style={{
                fontSize: 12.5,
                fontWeight: isActive ? 700 : 500,
                fill: isActive ? "var(--surface)" : "var(--ink)",
                transition: "fill 0.2s",
                pointerEvents: "none",
              }}
            >
              {a.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Ícono "i" con globo informativo (hover, foco y clic/toque). */
function InfoTip() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      style={{ position: "relative", display: "inline-flex" }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
    >
      <button
        type="button"
        aria-label="Cómo se mide cada skill"
        aria-expanded={open}
        onClick={(e) => {
          // Mouse: el hover ya lo abrió; táctil/teclado: alterna
          const isMouse = (e.nativeEvent as PointerEvent).pointerType === "mouse";
          setOpen((o) => (isMouse ? true : !o));
        }}
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          border: "1px solid var(--edge)",
          background: open ? "var(--accent)" : "transparent",
          color: open ? "var(--surface)" : "var(--ink-light)",
          fontSize: 12,
          fontWeight: 700,
          fontFamily: "Georgia, serif",
          fontStyle: "italic",
          lineHeight: 1,
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.15s",
        }}
      >
        i
      </button>
      {open && (
        <div
          role="tooltip"
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: 0,
            zIndex: 20,
            width: "min(290px, 78vw)",
            padding: "12px 14px",
            borderRadius: 10,
            border: "1px solid var(--edge)",
            background: "var(--surface)",
            boxShadow: "0 12px 28px -10px rgb(0 0 0 / 0.35)",
            fontSize: 12,
            lineHeight: 1.5,
            color: "var(--ink)",
          }}
        >
          <p style={{ margin: "0 0 8px" }}>
            Cada skill se mide por la <strong style={{ color: "var(--ink-dark)" }}>complejidad de los proyectos</strong>,
            no por la cantidad de herramientas. Toca un skill para ver qué usé.
          </p>
          <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 3 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n} style={{ display: "flex", gap: 8, color: "var(--ink-light)" }}>
                <span style={{ color: "var(--accent)", fontWeight: 700, width: 10 }}>{n}</span>
                <span>{LEVELS[n]}</span>
              </li>
            ))}
          </ol>
          <p style={{ margin: "8px 0 0", color: "var(--ink-light)" }}>
            La línea punteada es el máximo entre todas las empresas.
          </p>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Sección ─────────────────────────
export default function TrayectoriaSection() {
  // null = ninguna abierta → se muestran las skills de todas las compañías
  const [selected, setSelected] = useState<number | null>(0);
  const [view, setView] = useState<"radar" | "lista">("radar");
  const [axis, setAxis] = useState(0);

  const techs = useMemo(() => {
    const list =
      selected === null
        ? EXPERIENCE.flatMap((e) => e.tech)
        : EXPERIENCE[selected].tech;
    return [...new Set(list)];
  }, [selected]);

  const groups = useMemo(() => groupTech(techs), [techs]);

  const current = selected === null ? null : EXPERIENCE[selected];
  const scores = current ? SCORES[current.company] ?? ALL_SCORES : ALL_SCORES;
  const values = AXES.map((a) => scores[a.key]);
  const ghost = current ? AXES.map((a) => ALL_SCORES[a.key]) : null;

  const activeAxis = AXES[axis];
  const axisTools = techs.filter((t) => AXIS_OF[t] === activeAxis.key);
  const level = Math.max(0, Math.min(5, Math.round(scores[activeAxis.key])));

  const tab = (id: "radar" | "lista", label: string) => (
    <button
      type="button"
      onClick={() => setView(id)}
      aria-pressed={view === id}
      style={{
        padding: "4px 12px",
        fontSize: 12.5,
        borderRadius: 999,
        border: "1px solid " + (view === id ? "var(--accent)" : "var(--edge)"),
        background: view === id ? "var(--accent)" : "transparent",
        color: view === id ? "var(--surface)" : "var(--ink)",
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      {label}
    </button>
  );

  const label10: React.CSSProperties = {
    fontSize: 10.5,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: "var(--ink-light)",
    margin: 0,
  };

  return (
    <div className="tray-layout">
      <style>{`
        .tray-layout {
          display: grid;
          gap: 2rem;
          grid-template-areas: "head" "timeline" "skills";
        }
        .tray-head { grid-area: head; }
        .tray-timeline { grid-area: timeline; }
        .tray-skills { grid-area: skills; }
        @media (min-width: 1024px) {
          .tray-layout {
            grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
            grid-template-areas: "timeline head" "timeline skills";
            grid-template-rows: auto 1fr;
            column-gap: 3rem;
            row-gap: 1.5rem;
            align-items: start;
          }
          .tray-sticky { position: sticky; top: 6rem; }
        }
        .tray-radar g[role="button"]:focus-visible text { text-decoration: underline; }
      `}</style>

      {/* Acordeones de empresas (izquierda en escritorio) */}
      <div className="feature-card tray-timeline">
        <ExperienceTimeline expanded={selected} onChange={setSelected} />
      </div>

      {/* Título (derecha en escritorio) */}
      <div className="tray-head">
        <h2 className="mb-3 feature-title">Trayectoria</h2>
        <p className="text-lg feature-desc" style={{ margin: 0 }}>
          Dónde he trabajado y qué herramientas usé en cada lugar.
        </p>
      </div>

      {/* Empresa seleccionada + skills */}
      <div className="tray-skills">
        <div
          className="tray-sticky"
          style={{
            border: "1px solid var(--edge)",
            borderRadius: 12,
            background: "var(--surface)",
            padding: "18px 20px",
          }}
        >
          <p style={{ ...label10, margin: "0 0 4px" }}>Empresa</p>
          <p style={{ fontSize: 17, fontWeight: 700, color: "var(--ink-dark)", margin: 0 }}>
            {current ? current.company : "Todas las empresas"}
          </p>
          <p style={{ fontSize: 12.5, color: "var(--ink-light)", margin: "2px 0 14px" }}>
            {current ? current.role : "Lo máximo alcanzado en cada skill"}
          </p>

          <div
            style={{
              borderTop: "1px solid var(--edge)",
              paddingTop: 14,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {/* Cabecera: título + selector de vista */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p style={label10}>Skills</p>
                {view === "radar" && <InfoTip />}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {tab("radar", "Radar")}
                {tab("lista", "Lista")}
              </div>
            </div>

            {view === "radar" ? (
              <>
                <div className="tray-radar">
                  <Radar
                    values={values}
                    ghost={ghost}
                    active={axis}
                    onSelect={setAxis}
                  />
                </div>

                {/* Detalle del skill elegido: nombre, nivel (puntos) y herramientas */}
                <div style={{ borderTop: "1px solid var(--edge)", paddingTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "var(--ink-dark)", margin: 0 }}>
                      {activeAxis.full}
                    </p>
                    <span role="img" aria-label={`Nivel ${level} de 5`} style={{ display: "inline-flex", gap: 4 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: n <= level ? "var(--accent)" : "transparent",
                            border: "1.5px solid " + (n <= level ? "var(--accent)" : "var(--edge)"),
                            transition: "all 0.25s",
                          }}
                        />
                      ))}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {axisTools.length > 0 ? (
                      axisTools.map((t) => (
                        <span
                          key={t}
                          style={{
                            fontSize: 11.5,
                            padding: "2px 9px",
                            borderRadius: 20,
                            border: "1px solid var(--accent)",
                            color: "var(--ink)",
                          }}
                        >
                          {t}
                        </span>
                      ))
                    ) : (
                      <span style={{ fontSize: 12, color: "var(--ink-light)" }}>
                        Sin herramientas de este skill en esta empresa.
                      </span>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {groups.map((g) => (
                  <div key={g.category}>
                    <p style={{ fontSize: 12, color: "var(--ink-light)", margin: "0 0 5px" }}>
                      {g.category}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {g.items.map((t) => (
                        <span
                          key={t}
                          style={{
                            fontSize: 11.5,
                            padding: "2px 9px",
                            borderRadius: 20,
                            border: "1px solid var(--edge)",
                            color: "var(--ink)",
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
