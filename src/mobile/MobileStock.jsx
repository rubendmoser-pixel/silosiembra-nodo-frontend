// src/mobile/MobileStock.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { apiGetInventario } from "../api";

export default function MobileStock({ token, onAuthError }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState("");

  // Evita setState después del unmount
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiGetInventario(token);
      if (!mountedRef.current) return;
      setRows(Array.isArray(data) ? data : [data]);
      setError("");
    } catch (err) {
      if (err.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      if (!mountedRef.current) return;
      setError(err.message || "Error al cargar inventario");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  const filtered = rows.filter((r) => {
    if (!filtro) return true;
    const f = filtro.toLowerCase();
    return (
      (r.codigo_ins && String(r.codigo_ins).toLowerCase().includes(f)) ||
      (r.insumo_desc && String(r.insumo_desc).toLowerCase().includes(f))
    );
  });

  return (
    <div>
      <h3 style={{ marginBottom: "0.75rem" }}>Inventario</h3>

      <input
        placeholder="Buscar insumo..."
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        style={{
          background: "rgba(15,23,42,0.25)",
          border: "1px solid rgba(148,163,184,0.18)",
          borderRadius: 10,
          padding: "0.4rem 0.6rem",
          color: "white",
          fontSize: "0.78rem",
          marginBottom: "0.8rem",
          width: "100%",
        }}
      />

      {error && (
        <p style={{ color: "#f43f5e", fontSize: "0.7rem", marginBottom: "0.5rem" }}>{error}</p>
      )}

      {loading ? (
        <p style={{ opacity: 0.5 }}>Cargando...</p>
      ) : filtered.length === 0 ? (
        <p style={{ opacity: 0.5, fontSize: "0.75rem" }}>Sin resultados.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {filtered.map((item) => (
            <div
              key={item.uuid_lote || `${item.id_deposito}-${item.codigo_ins}-${item.qr_code || ""}`}
              style={{
                background: "rgba(15,23,42,0.45)",
                border: "1px solid rgba(148,163,184,0.04)",
                borderRadius: 14,
                padding: "0.6rem 0.65rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 500, fontSize: "0.78rem" }}>{item.codigo_ins}</div>
                <div style={{ fontSize: "0.65rem", opacity: 0.55 }}>
                  {item.created_at?.slice(0, 10)}
                </div>
              </div>
              {item.insumo_desc && (
                <div style={{ fontSize: "0.7rem", opacity: 0.7 }}>{item.insumo_desc}</div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "0.35rem",
                }}
              >
                <div style={{ fontSize: "0.7rem" }}>
                  Depósito: <b>{item.id_deposito}</b>
                </div>
                <div
                  style={{
                    background: "rgba(56,189,248,0.16)",
                    border: "1px solid rgba(56,189,248,0.38)",
                    borderRadius: 999,
                    padding: "0.1rem 0.5rem",
                    fontSize: "0.65rem",
                  }}
                >
                  {Number(item.cantidad_actual_kg || 0).toFixed(3)} kg
                </div>
              </div>

              {item.qr_code && (
                <div style={{ fontSize: "0.6rem", opacity: 0.4, marginTop: "0.25rem" }}>
                  QR: {item.qr_code}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
