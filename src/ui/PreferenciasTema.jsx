import { useEffect, useState } from "react";

/* =========================================================
 * PreferenciasTema
 * - Selector para cambiar el tema (color de fondo/paneles)
 * - Persiste en localStorage y aplica en <html data-tema="...">
 * - Nombres y comentarios en español
 * ======================================================= */

const CLAVE_STORAGE = "preferencia-tema";
const TEMAS = [
  { id: "default", nombre: "Predeterminado" },
  { id: "grafito", nombre: "Grafito" },
  { id: "carbon",  nombre: "Carbón" },
  { id: "pizarra", nombre: "Pizarra" },
];

export default function PreferenciasTema({ compacto = false }) {
  const [tema, setTema] = useState(() => {
    try {
      return localStorage.getItem(CLAVE_STORAGE) || "default";
    } catch {
      return "default";
    }
  });

  // Aplica el tema al cargar y cuando cambia
  useEffect(() => {
    const root = document.documentElement;
    if (tema === "default") {
      root.removeAttribute("data-tema");
    } else {
      root.setAttribute("data-tema", tema);
    }
    try {
      localStorage.setItem(CLAVE_STORAGE, tema);
    } catch {}
  }, [tema]);

  return (
    <div
      className="u-panel"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: compacto ? "4px 8px" : "8px 12px",
        background: "transparent",
        border: "1px solid rgba(148,163,184,0.20)",
      }}
      title="Preferencias de color"
    >
      {!compacto && (
        <span style={{ fontSize: "13px", opacity: 0.8 }}>Tema:</span>
      )}

      <select
        value={tema}
        onChange={(e) => setTema(e.target.value)}
        className="u-input"
        style={{ height: "32px" }}
      >
        {TEMAS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.nombre}
          </option>
        ))}
      </select>

      {/* Vista previa de colores (decorativa) */}
      <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
        <Muestra tema={tema} />
      </div>
    </div>
  );
}

/* Pequeña muestra de colores del tema activo */
function Muestra({ tema }) {
  // Podríamos mapear por tema, pero como las variables se aplican en :root,
  // leemos estilos computados para mostrar el color real.
  const [colores, setColores] = useState({ fondo: "#000", panel: "#000" });

  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setColores({
      fondo: cs.getPropertyValue("--color-fondo").trim(),
      panel: cs.getPropertyValue("--color-panel").trim(),
    });
  }, [tema]);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span
        title="Fondo"
        style={{
          width: 12,
          height: 12,
          borderRadius: 4,
          background: colores.fondo,
          border: "1px solid rgba(255,255,255,0.15)",
          display: "inline-block",
        }}
      />
      <span
        title="Panel"
        style={{
          width: 12,
          height: 12,
          borderRadius: 4,
          background: colores.panel,
          border: "1px solid rgba(255,255,255,0.15)",
          display: "inline-block",
        }}
      />
    </div>
  );
}
