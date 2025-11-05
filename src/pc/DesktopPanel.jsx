// src/pc/DesktopPanel.jsx
import { useEffect, useState, useMemo, useCallback } from "react";
import { apiSalud, apiGetDepositosAll } from "../api";
import DesktopSitios from "./DesktopSitios";

export default function DesktopPanel({ token, onAuthError }) {
  const [tab, setTab] = useState("dashboard");

  // --------- estado panel (salud/sesión) ----------
  const [salud, setSalud] = useState(null);
  const [error, setError] = useState("");

  // --------- estado depósitos (solo cuando tab === 'depositos') ----------
  const [depositos, setDepositos] = useState([]);
  const [depLoading, setDepLoading] = useState(false);
  const [depQ, setDepQ] = useState("");

  // cargar salud al montar o si cambia token/onAuthError
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await apiSalud(token);
        if (!alive) return;
        setSalud(data);
      } catch (err) {
        if (err.code === "AUTH_401") return onAuthError?.();
        setError(err.message || "Error en /api/salud");
      }
    })();
    return () => {
      alive = false;
    };
  }, [token, onAuthError]);

  // función memoizada para cargar depósitos
  const loadDepositos = useCallback(async () => {
    setDepLoading(true);
    setError("");
    try {
      const data = await apiGetDepositosAll(token);
      // la API a veces devuelve objeto único, lo normalizo a array
      setDepositos(Array.isArray(data) ? data : [data]);
    } catch (err) {
      if (err.code === "AUTH_401") return onAuthError?.();
      setError(err.message || "Error al listar depósitos");
    } finally {
      setDepLoading(false);
    }
  }, [token, onAuthError]);

  // cargar depósitos cuando entro a la pestaña
  useEffect(() => {
    if (tab !== "depositos") return;
    loadDepositos();
  }, [tab, loadDepositos]);

  const depFiltered = useMemo(() => {
    const t = depQ.trim().toLowerCase();
    if (!t) return depositos;
    return depositos.filter((d) =>
      [d.id_deposito, d.id_sitio, d.codigo_dep, d.descripcion, d.estado]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(t))
    );
  }, [depositos, depQ]);

  return (
    <div className="desktop-shell">
      {/* Lateral */}
      <aside className="sidebar">
        <div className="side-title">CMDB-NODO</div>

        <div className="side-section">General</div>
        <SideBtn active={tab === "dashboard"} onClick={() => setTab("dashboard")}>
          Panel
        </SideBtn>

        <div className="side-sep" />

        <div className="side-section">Infraestructura</div>
        <SideBtn active={tab === "sitios"} onClick={() => setTab("sitios")}>
          Sitios
        </SideBtn>
        <SideBtn active={tab === "depositos"} onClick={() => setTab("depositos")}>
          Depósitos
        </SideBtn>
      </aside>

      {/* Contenido */}
      <section className="content">
        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div className="cards-row">
            {/* tarjeta salud */}
            <div className="card card-green">
              <div className="k-label">Estado API</div>
              <div className="k-value">{salud ? "✅ ok" : "…"}</div>
              <div className="k-sub">
                {salud ? JSON.stringify(salud) : "consultando /api/salud"}
              </div>
            </div>

            {/* tarjeta sesión */}
            <div className="card card-dark">
              <div className="k-label">Sesión</div>
              <div className="k-value">Estás logueado ✅</div>
              <div className="k-sub">(token en localStorage)</div>
            </div>
          </div>
        )}

        {/* SITIOS */}
        {tab === "sitios" && <DesktopSitios token={token} onAuthError={onAuthError} />}

        {/* DEPÓSITOS */}
        {tab === "depositos" && (
          <div className="card">
            <div className="card-header">
              <h2 style={{ margin: 0 }}>Depósitos</h2>
              <div className="card-actions" style={{ gap: 8 }}>
                <input
                  placeholder="Buscar por código, descripción, estado…"
                  value={depQ}
                  onChange={(e) => setDepQ(e.target.value)}
                />
                <button onClick={loadDepositos} disabled={depLoading}>
                  {depLoading ? "Actualizando…" : "Actualizar"}
                </button>
              </div>
            </div>

            {error && <div className="err">{error}</div>}

            <div className="table-wrap">
              <table className="std-table">
                <thead>
                  <tr>
                    <Th>ID</Th>
                    <Th>Sitio</Th>
                    <Th>Código</Th>
                    <Th>Descripción</Th>
                    <Th>Estado</Th>
                  </tr>
                </thead>
                <tbody>
                  {depFiltered.map((d) => (
                    <tr key={d.id_deposito}>
                      <Td>#{d.id_deposito}</Td>
                      <Td>{d.id_sitio}</Td>
                      <Td>
                        <code>{d.codigo_dep}</code>
                      </Td>
                      <Td>{d.descripcion || ""}</Td>
                      <Td>
                        <span className={`pill ${d.estado === "activo" ? "pill-ok" : "pill-warn"}`}>
                          {d.estado}
                        </span>
                      </Td>
                    </tr>
                  ))}
                  {depFiltered.length === 0 && (
                    <tr>
                      <Td colSpan={5} style={{ opacity: 0.6, textAlign: "center" }}>
                        {depLoading ? "Cargando…" : "Sin resultados"}
                      </Td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/* ---- helpers UI ---- */
function SideBtn({ active, onClick, children }) {
  return (
    <button className={`side-btn ${active ? "active" : ""}`} onClick={onClick} type="button">
      {children}
    </button>
  );
}

function Th({ children }) {
  return <th className="th">{children}</th>;
}

function Td({ children, colSpan, style }) {
  return (
    <td className="td" colSpan={colSpan} style={style}>
      {children}
    </td>
  );
}

