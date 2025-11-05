// src/mobile/MobileInsumos.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { apiGetInsumos, apiCreateInsumo } from "../api";

export default function MobileInsumos({ token, onAuthError }) {
  const [list, setList] = useState([]);
  const [codigo, setCodigo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await apiGetInsumos(token);
      if (!mountedRef.current) return;
      setList(Array.isArray(rows) ? rows : [rows]);
      setError("");
    } catch (err) {
      if (err.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      if (!mountedRef.current) return;
      setError(err.message || "Error al listar insumos");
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

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiCreateInsumo(token, {
        codigo_ins: codigo,
        descripcion,
      });
      setCodigo("");
      setDescripcion("");
      await load();
    } catch (err) {
      if (err.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      setError(err.message || "No se pudo crear el insumo");
    }
  };

  return (
    <div>
      <h3 style={{ marginBottom: "0.75rem" }}>Insumos</h3>

      <form
        onSubmit={onSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          marginBottom: "1rem",
          background: "rgba(15,23,42,0.35)",
          border: "1px solid rgba(148,163,184,0.05)",
          borderRadius: 16,
          padding: "0.75rem",
        }}
      >
        <input
          placeholder="Código insumo *"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          style={inputStyle}
        />
        <button
          type="submit"
          style={{
            background: "linear-gradient(135deg, #38bdf8, #0ea5e9)",
            border: "none",
            borderRadius: 999,
            padding: "0.45rem 0.4rem",
            color: "white",
            fontWeight: 500,
            fontSize: "0.8rem",
          }}
        >
          Guardar
        </button>
      </form>

      {error && (
        <p style={{ color: "#f43f5e", fontSize: "0.7rem", marginBottom: "0.5rem" }}>{error}</p>
      )}

      {loading ? (
        <p style={{ opacity: 0.5 }}>Cargando...</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          {list.map((item) => (
            <div
              key={item.id_insumo || item.codigo_ins}
              style={{
                background: "rgba(15,23,42,0.45)",
                border: "1px solid rgba(148,163,184,0.04)",
                borderRadius: 14,
                padding: "0.6rem 0.65rem",
              }}
            >
              <div style={{ fontWeight: 500, fontSize: "0.8rem" }}>{item.codigo_ins}</div>
              {item.descripcion && (
                <div style={{ fontSize: "0.7rem", opacity: 0.7 }}>{item.descripcion}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  background: "rgba(15,23,42,0.25)",
  border: "1px solid rgba(148,163,184,0.18)",
  borderRadius: 10,
  padding: "0.4rem 0.6rem",
  color: "white",
  fontSize: "0.78rem",
};
