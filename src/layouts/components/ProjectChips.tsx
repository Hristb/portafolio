"use client";
import React, { useState } from "react";

export type ProjectAxis = "backend" | "cloud" | "datos" | "arq" | "frontend";

interface ProjectDetail {
  summary: string;
  did: string[];
  /** Áreas (ejes del radar) que tocó este proyecto */
  axes: ProjectAxis[];
}

// Qué hice en cada proyecto. Redactado a partir de lo que ya está en el sitio
// (trayectoria y Sobre mí) — ajústalo con más detalle cuando quieras.
export const PROJECT_DETAILS: Record<string, ProjectDetail> = {
  "Neobanco – Banco por WhatsApp": {
    summary: "Neobanco que funciona por WhatsApp y se conecta al core bancario.",
    axes: ["backend", "arq"],
    did: [
      "APIs y microservicios multicapa para conectar el canal digital con el core bancario, bajo estándares BIAN",
      "Interoperabilidad de billeteras Yape/Mibanco, transferencias interbancarias y pagos entre tarjetas",
    ],
  },
  "MibancoLab – Simulador ADN": {
    summary:
      "Herramienta para que los asesores de MiBanco monitoreen el avance de sus metas comerciales y proyecten si las cumplirán y cuál sería su remuneración mensual.",
    axes: ["frontend", "backend"],
    did: ["Desarrollo fullstack dentro del ecosistema MiBancoLab (Angular y microservicios)"],
  },
  "Programa de Puntos y Referidos": {
    summary: "Sistema de fidelización de punta a punta.",
    axes: ["backend"],
    did: ["Desarrollo de los servicios del programa dentro del ecosistema MiBancoLab"],
  },
  "Academia de Progreso": {
    summary: "Plataforma educativa para microempresarios.",
    axes: ["frontend", "backend", "cloud"],
    did: [
      "Frontend en Angular",
      "Microservicios de gestión de cursos y certificados",
      "Cargas masivas con Azure Data Factory",
    ],
  },
  "YEVO – Comunidades": {
    summary: "Plataforma de préstamos con comunidades.",
    axes: ["backend", "cloud"],
    did: [
      "Integración del ChatBot Botmaker",
      "Azure Functions para módulos financieros y automatización",
    ],
  },
  "Azure Personalizer": {
    summary: "Personalización de cursos según el perfil de cada usuario.",
    axes: ["cloud"],
    did: ["Implementación de Azure Personalizer para personalizar los cursos"],
  },
  "Sistema de Perfilamiento – INER": {
    summary: "Sistema de perfilamiento de riesgo de contribuyentes.",
    axes: ["backend", "datos"],
    did: [
      "Servicios para la captura de variables de riesgo de los contribuyentes",
      "Algoritmos de agrupamiento para evaluar perfiles de riesgo",
      "Reportes claros de perfiles para la toma de decisiones",
    ],
  },
  "SIAC – Sistema de Atención al Cliente – Claro Perú": {
    summary: "Sistema de atención al cliente de Claro Perú.",
    axes: ["datos", "backend"],
    did: [
      "Optimización de consultas en la capa de datos para alto rendimiento",
      "Servicios para nuevas promociones y productos Claro",
      "Optimización de procesos batch de generación de boletas",
    ],
  },
  "Dashboard KPI Gerencial": {
    summary: "Dashboard gerencial con indicadores del negocio.",
    axes: ["datos", "frontend"],
    did: ["KPIs de ventas, cuentas por cobrar y rendimiento"],
  },
  "Sistema Helpdesk Open Source": {
    summary: "Sistema de mesa de ayuda de código abierto.",
    axes: ["backend"],
    did: ["Implementación y capacitación del sistema a los usuarios"],
  },
  "Sistema Evaluación de Postulantes": {
    summary: "Sistema web piloto para evaluar a nuevos postulantes.",
    axes: ["frontend", "backend"],
    did: ["Desarrollo del sistema web piloto de evaluación psicológica"],
  },
};

interface Props {
  projects: string[];
  /** Tamaño de letra de los chips */
  fontSize?: number;
  /** Modo controlado (opcional): proyecto abierto y callback al cambiar */
  value?: string | null;
  onChange?: (project: string | null) => void;
}

/** Chips de proyecto clicables: al tocar uno se muestra qué hice en él. */
export default function ProjectChips({ projects, fontSize = 12, value, onChange }: Props) {
  const [internal, setInternal] = useState<string | null>(null);
  const open = value !== undefined ? value : internal;
  const setOpen = (v: string | null) => {
    setInternal(v);
    onChange?.(v);
  };
  const detail = open ? PROJECT_DETAILS[open] : null;

  // Un solo proyecto: sus logros ya se listan debajo, así que es solo una etiqueta
  if (projects.length === 1) {
    return (
      <span
        style={{
          display: "inline-block",
          fontSize,
          padding: "3px 10px",
          borderRadius: 6,
          border: "1px solid var(--edge)",
          background: "var(--surface)",
          color: "var(--ink)",
        }}
      >
        {projects[0]}
      </span>
    );
  }

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {projects.map((p) => {
          const on = open === p;
          return (
            <button
              key={p}
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(on ? null : p)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize,
                padding: "3px 10px",
                borderRadius: 6,
                textAlign: "left",
                border: "1px solid " + (on ? "var(--accent)" : "var(--edge)"),
                background: on
                  ? "color-mix(in srgb, var(--accent) 12%, var(--surface))"
                  : "var(--surface)",
                color: on ? "var(--ink-dark)" : "var(--ink)",
                fontWeight: on ? 600 : 400,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {p}
              <span
                aria-hidden="true"
                style={{
                  fontSize: fontSize + 2,
                  lineHeight: 1,
                  color: on ? "var(--accent)" : "var(--ink-light)",
                  transform: on ? "rotate(90deg)" : "none",
                  transition: "transform 0.2s",
                }}
              >
                ›
              </span>
            </button>
          );
        })}
      </div>

      {!open && (
        <p style={{ fontSize: 11.5, fontStyle: "italic", color: "var(--ink-light)", margin: "8px 0 0" }}>
          Toca un proyecto para ver qué hice.
        </p>
      )}

      {open && detail && (
        <div
          key={open}
          style={{
            marginTop: 10,
            padding: "10px 14px",
            borderLeft: "3px solid var(--accent)",
            borderRadius: "0 8px 8px 0",
            background: "var(--surface)",
          }}
        >
          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--ink-dark)", margin: "0 0 2px" }}>{open}</p>
          <p style={{ fontSize: 12.5, color: "var(--ink-light)", margin: "0 0 8px", lineHeight: 1.5 }}>
            {detail.summary}
          </p>
          <p style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--ink-light)", margin: "0 0 4px" }}>
            Lo que hice
          </p>
          <ul style={{ margin: 0, paddingLeft: 16, display: "flex", flexDirection: "column", gap: 3 }}>
            {detail.did.map((d) => (
              <li key={d} style={{ fontSize: 12.5, lineHeight: 1.55, color: "var(--ink)" }}>
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
