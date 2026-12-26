"use client";
import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import ExperienceTimeline, { EXPERIENCE } from "./ExperienceTimeline";
import ProjectChips, { PROJECT_DETAILS } from "./ProjectChips";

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
  { key: "backend", label: "Backend", short: "Backend", full: "Backend" },
  { key: "cloud", label: "Cloud & DevOps", short: "Cloud", full: "Cloud y DevOps" },
  { key: "datos", label: "Datos", short: "Datos", full: "Bases de datos" },
  { key: "arq", label: "Arquitectura", short: "Arquitectura", full: "Arquitectura y buenas prácticas" },
  { key: "frontend", label: "Frontend", short: "Frontend", full: "Frontend" },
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
  "Indra Perú": { backend: 5, cloud: 4, datos: 3, arq: 4, frontend: 3 },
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
  /** Ejes que tocó el proyecto elegido (los demás se atenúan). null = todos */
  focus: AxisKey[] | null;
}

function Radar({ values, ghost, active, onSelect, focus }: RadarProps) {
  const animated = useTween(values);
  const [hover, setHover] = useState<number | null>(null);
  const [compact, setCompact] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const gid = useId().replace(/:/g, "");

  // En espacios angostos (móvil) las etiquetas se agrandan y se acortan para que se lean
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const measure = () => setCompact(el.getBoundingClientRect().width < 340);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fs = compact ? 16 : 12.5;
  const pillH = compact ? 28 : 22;

  return (
    <svg
      ref={svgRef}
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
        const inFocus = !!focus && focus.includes(a.key);
        const on = i === active || i === hover || inFocus;
        return (
          <polygon
            key={a.key}
            points={wedge(i)}
            fill="var(--accent)"
            opacity={on ? (i === active ? 0.16 : inFocus ? 0.1 : 0.07) : 0}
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
        const dim = !!focus && !focus.includes(AXES[i].key);
        return (
          <g key={AXES[i].key} opacity={dim ? 0.35 : 1} style={{ transition: "opacity 0.25s" }}>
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
        const dimLabel = !!focus && !focus.includes(a.key);
        const text = compact ? a.short : a.label;
        const w = text.length * fs * 0.55 + 22;
        const rx = anchor === "start" ? lx - 11 : anchor === "end" ? lx + 11 - w : lx - w / 2;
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
            style={{ cursor: "pointer", outline: "none", opacity: dimLabel ? 0.4 : 1, transition: "opacity 0.25s" }}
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
              y={ly + dy - pillH * 0.64}
              width={w}
              height={pillH}
              rx={pillH / 2}
              fill={isActive ? "var(--accent)" : "var(--surface)"}
              stroke={isActive || hover === i ? "var(--accent)" : "var(--edge)"}
              style={{ transition: "fill 0.2s, stroke 0.2s" }}
            />
            <text
              x={anchor === "middle" ? lx : anchor === "start" ? rx + 11 : rx + w - 11}
              y={ly + dy}
              textAnchor={anchor}
              style={{
                fontSize: fs,
                fontWeight: isActive ? 700 : 500,
                fill: isActive ? "var(--surface)" : "var(--ink)",
                transition: "fill 0.2s",
                pointerEvents: "none",
              }}
            >
              {text}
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
  const [shift, setShift] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);

  // Mantiene el globo dentro de la pantalla (útil en móvil)
  useLayoutEffect(() => {
    if (!open || !tipRef.current) {
      setShift(0);
      return;
    }
    const margin = 12;
    const vw = document.documentElement.clientWidth;
    const r = tipRef.current.getBoundingClientRect();
    const base = r.left - shift; // posición sin desplazamiento
    let dx = 0;
    if (base + r.width > vw - margin) dx = vw - margin - (base + r.width);
    if (base + dx < margin) dx = margin - base;
    setShift(dx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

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
          ref={tipRef}
          role="tooltip"
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            left: shift,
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
interface SkillsBodyProps {
  /** Índice de empresa, o null = todas */
  index: number | null;
  /** Proyecto elegido (resalta las áreas que tocó) */
  project?: string | null;
  onClearProject?: () => void;
  view: "radar" | "lista";
  setView: (v: "radar" | "lista") => void;
  axis: number;
  setAxis: (i: number) => void;
}

/** Cabecera (Skills + info + Radar/Lista) y vista elegida. Se usa en escritorio y en móvil. */
function SkillsBody({ index, project, onClearProject, view, setView, axis, setAxis }: SkillsBodyProps) {
  const techs = useMemo(() => {
    const list =
      index === null ? EXPERIENCE.flatMap((e) => e.tech) : EXPERIENCE[index].tech;
    return [...new Set(list)];
  }, [index]);

  const groups = useMemo(() => groupTech(techs), [techs]);

  const current = index === null ? null : EXPERIENCE[index];
  const scores = current ? SCORES[current.company] ?? ALL_SCORES : ALL_SCORES;
  const values = AXES.map((a) => scores[a.key]);
  const ghost = current ? AXES.map((a) => ALL_SCORES[a.key]) : null;

  // Ejes del proyecto elegido (si hay)
  const focus: AxisKey[] | null =
    project && PROJECT_DETAILS[project] ? (PROJECT_DETAILS[project].axes as AxisKey[]) : null;

  // Al elegir un proyecto, el eje activo salta al primero que tocó
  useEffect(() => {
    if (!focus) return;
    const first = AXES.findIndex((a) => focus.includes(a.key));
    if (first >= 0) setAxis(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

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
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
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
          {focus && project && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "6px 6px 6px 12px",
                borderRadius: 999,
                border: "1px solid var(--accent)",
                background: "color-mix(in srgb, var(--accent) 10%, var(--surface))",
              }}
            >
              <span style={{ fontSize: 12, color: "var(--ink)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                <span style={{ color: "var(--ink-light)" }}>Proyecto: </span>
                <strong style={{ color: "var(--ink-dark)" }}>{project}</strong>
              </span>
              {onClearProject && (
                <button
                  type="button"
                  onClick={onClearProject}
                  aria-label="Quitar proyecto"
                  style={{
                    flexShrink: 0,
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    border: "none",
                    background: "var(--accent)",
                    color: "var(--surface)",
                    fontSize: 14,
                    lineHeight: 1,
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              )}
            </div>
          )}

          <div className="tray-radar">
            <Radar values={values} ghost={ghost} active={axis} onSelect={setAxis} focus={focus} />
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
  );
}

/** Vista móvil: chips de empresa + una sola pestaña a la vez (Experiencia o Skills). */
function TrayectoriaMobile({
  index,
  onSelect,
  project,
  onProject,
  view,
  setView,
  axis,
  setAxis,
}: {
  index: number;
  onSelect: (i: number) => void;
  project: string | null;
  onProject: (p: string | null) => void;
  view: "radar" | "lista";
  setView: (v: "radar" | "lista") => void;
  axis: number;
  setAxis: (i: number) => void;
}) {
  const [tab, setTab] = useState<"exp" | "skills">("exp");
  const [showAll, setShowAll] = useState(false);
  const exp = EXPERIENCE[index];

  const HL_LIMIT = 3;
  const highlights = showAll ? exp.highlights : exp.highlights.slice(0, HL_LIMIT);
  const hasMore = exp.highlights.length > HL_LIMIT;

  const label10: React.CSSProperties = {
    fontSize: 10.5,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: "var(--ink-light)",
    margin: "0 0 8px",
  };

  const seg = (id: "exp" | "skills", text: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      style={{
        flex: 1,
        padding: "8px 12px",
        fontSize: 13.5,
        fontWeight: tab === id ? 600 : 500,
        borderRadius: 999,
        border: "none",
        background: tab === id ? "var(--surface)" : "transparent",
        color: tab === id ? "var(--ink-dark)" : "var(--ink-light)",
        boxShadow: tab === id ? "0 1px 4px rgb(0 0 0 / 0.14)" : "none",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      {text}
    </button>
  );

  return (
    <div
      style={{
        border: "1px solid var(--edge)",
        borderRadius: 14,
        background: "var(--surface-alt)",
        padding: "16px 16px 18px",
      }}
    >
      {/* Chips de empresa */}
      <div
        role="tablist"
        aria-label="Empresas"
        className="tray-chips"
        style={{
          display: "flex",
          gap: 8,
          overflowX: "auto",
          margin: "0 -16px",
          padding: "0 16px 4px",
          scrollbarWidth: "none",
        }}
      >
        {EXPERIENCE.map((e, i) => {
          const on = i === index;
          return (
            <button
              key={e.company}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                onSelect(i);
                setShowAll(false);
              }}
              style={{
                flexShrink: 0,
                padding: "7px 14px",
                fontSize: 13,
                fontWeight: on ? 600 : 500,
                borderRadius: 999,
                whiteSpace: "nowrap",
                border: "1px solid " + (on ? "var(--accent)" : "var(--edge)"),
                background: on ? "var(--accent)" : "var(--surface)",
                color: on ? "var(--surface)" : "var(--ink)",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              {e.company}
            </button>
          );
        })}
      </div>

      {/* Resumen de la empresa */}
      <div style={{ margin: "16px 0 14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <p style={{ fontSize: 17, fontWeight: 700, color: "var(--ink-dark)", margin: 0 }}>
            {exp.company}
          </p>
          {exp.active && (
            <span
              style={{
                fontSize: 9.5,
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: 10,
                border: "1px solid var(--accent)",
                color: "var(--accent)",
                letterSpacing: "0.06em",
              }}
            >
              actual
            </span>
          )}
        </div>
        <p style={{ fontSize: 13.5, color: "var(--ink)", margin: "2px 0 0" }}>{exp.role}</p>
        <p style={{ fontSize: 12, color: "var(--ink-light)", margin: "2px 0 0" }}>
          {exp.period} · {exp.duration}
        </p>
      </div>

      {/* Selector: una sola vista a la vez */}
      <div
        role="tablist"
        aria-label="Vista"
        style={{
          display: "flex",
          gap: 4,
          padding: 4,
          borderRadius: 999,
          background: "var(--edge)",
          marginBottom: 16,
        }}
      >
        {seg("exp", "Experiencia")}
        {seg("skills", "Skills")}
      </div>

      <div key={`${tab}-${index}`} className="tray-fade">
        {tab === "exp" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <p style={label10}>Proyectos</p>
              <ProjectChips key={exp.company} projects={exp.projects} fontSize={12} value={project && exp.projects.includes(project) ? project : null} onChange={onProject} />
            </div>

            <div>
              <p style={label10}>En la empresa</p>
              <ul style={{ margin: 0, paddingLeft: 16, display: "flex", flexDirection: "column", gap: 6 }}>
                {highlights.map((h) => (
                  <li key={h} style={{ fontSize: 13, lineHeight: 1.55, color: "var(--ink-light)" }}>
                    {h}
                  </li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  style={{
                    marginTop: 10,
                    padding: 0,
                    border: "none",
                    background: "transparent",
                    color: "var(--accent)",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {showAll ? "Ver menos" : `Ver más (${exp.highlights.length - HL_LIMIT})`}
                </button>
              )}
            </div>
          </div>
        ) : (
          <SkillsBody
            index={index}
            project={project}
            onClearProject={() => onProject(null)}
            view={view}
            setView={setView}
            axis={axis}
            setAxis={setAxis}
          />
        )}
      </div>
    </div>
  );
}

export default function TrayectoriaSection() {
  // null = ninguna abierta → se muestran las skills de todas las compañías
  const [selected, setSelected] = useState<number | null>(0);
  const [view, setView] = useState<"radar" | "lista">("radar");
  const [axis, setAxis] = useState(0);
  const [project, setProject] = useState<string | null>(null);

  // Al cambiar de empresa se limpia el proyecto elegido
  const changeCompany = (i: number | null) => {
    setSelected(i);
    setProject(null);
  };

  const current = selected === null ? null : EXPERIENCE[selected];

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
          gap: 1.75rem;
          /* minmax(0,1fr): la columna nunca crece más que la pantalla */
          grid-template-columns: minmax(0, 1fr);
          grid-template-areas: "head" "mobile";
        }
        .tray-layout > * { min-width: 0; }
        .tray-head { grid-area: head; }
        .tray-mobile { grid-area: mobile; }
        .tray-timeline { grid-area: timeline; display: none; }
        .tray-skills { grid-area: skills; display: none; }
        .tray-chips::-webkit-scrollbar { display: none; }
        .tray-fade { animation: tray-fade 0.3s ease; }
        @keyframes tray-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .tray-fade { animation: none; } }
        @media (min-width: 1024px) {
          .tray-layout {
            grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
            grid-template-areas: "timeline head" "timeline skills";
            grid-template-rows: auto 1fr;
            column-gap: 3rem;
            row-gap: 1.5rem;
            align-items: start;
          }
          .tray-mobile { display: none; }
          .tray-timeline { display: block; }
          .tray-skills { display: block; }
          .tray-sticky { position: sticky; top: 6rem; }
        }
        .tray-radar g[role="button"]:focus-visible text { text-decoration: underline; }
      `}</style>

      {/* Título */}
      <div className="tray-head">
        <h2 className="mb-3 feature-title">Trayectoria</h2>
        <p className="text-lg feature-desc" style={{ margin: 0 }}>
          Dónde he trabajado y qué herramientas usé en cada lugar.
        </p>
      </div>

      {/* Móvil / tablet: una sola tarjeta, una vista a la vez */}
      <div className="tray-mobile">
        <TrayectoriaMobile
          index={selected ?? 0}
          onSelect={changeCompany}
          project={project}
          onProject={setProject}
          view={view}
          setView={setView}
          axis={axis}
          setAxis={setAxis}
        />
      </div>

      {/* Escritorio: acordeones de empresas (izquierda) */}
      <div className="feature-card tray-timeline">
        <ExperienceTimeline
          expanded={selected}
          onChange={changeCompany}
          project={project}
          onProjectChange={setProject}
        />
      </div>

      {/* Escritorio: empresa seleccionada + skills en panel fijo */}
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
          <div style={{ borderTop: "1px solid var(--edge)", paddingTop: 14 }}>
            <SkillsBody
              index={selected}
              project={project}
              onClearProject={() => setProject(null)}
              view={view}
              setView={setView}
              axis={axis}
              setAxis={setAxis}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
