// src/mobile/MobileDepositos.jsx
import { useEffect, useRef, useState } from "react";
import { apiGetDepositosAll } from "../api";

export default function MobileDepositos({ token, onAuthError }) {
  const [list, setList] = useState([]);
  const [err, setErr] = useState("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    (async () => {
      try {
        const data = await apiGetDepositosAll(token);
        if (!mountedRef.current) return;
        setList(Array.isArray(data) ? data : [data]);
      } catch (e) {
        if (e.code === "AUTH_401") {
          onAuthError?.();
          return;
        }
        if (!mountedRef.current) return;
        setErr(e.message || "Error al listar depósitos");
      }
    })();

    return () => {
      mountedRef.current = false;
    };
  }, [token, onAuthError]);

  return (
    <div>
      <h3 style={{ marginBottom: "0.6rem" }}>Depósitos</h3>
      {err && <p style={{ color: "#f43f5e", fontSize: "0.7rem" }}>{err}</p>}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
        {list.map((d) => (
          <div
            key={d.id_deposito}
            style={{
              background: "rgba(15,23,42,0.45)",
              border: "1px solid rgba(148,163,184,0.05)",
              borderRadius: 14,
              padding: "0.5rem 0.6rem",
            }}
          >
            <div style={{ fontWeight: 500, fontSize: "0.78rem" }}>{d.codigo_dep}</div>
            <div style={{ fontSize: "0.65rem", opacity: 0.65 }}>sitio {d.id_sitio}</div>
            {d.descripcion && (
              <div style={{ fontSize: "0.6rem", opacity: 0.5 }}>{d.descripcion}</div>
            )}
          </div>
        ))}
        {list.length === 0 && (
          <p style={{ opacity: 0.5, fontSize: "0.65rem" }}>(no hay depósitos)</p>
        )}
      </div>
    </div>
  );
}
