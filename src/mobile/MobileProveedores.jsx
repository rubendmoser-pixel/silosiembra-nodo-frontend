// src/mobile/MobileProveedores.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiGetProveedores,
  apiCreateProveedor,
  apiGetUsuarioClientesScope,
  apiGetClientes,
} from "../api";

export default function MobileProveedores({ token, onAuthError }) {
  const [list, setList] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [clienteSel, setClienteSel] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // form
  const [razon, setRazon] = useState("");
  const [cuit, setCuit] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [estado, setEstado] = useState("activo");

  // para evitar setState luego del unmount
  const mountedRef = useRef(true);

  const loadProveedores = useCallback(async () => {
    try {
      const data = await apiGetProveedores(token);
      if (!mountedRef.current) return;
      setList(Array.isArray(data) ? data : [data]);
    } catch (err) {
      if (err.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      if (!mountedRef.current) return;
      setError(err.message || "Error al cargar proveedores");
    }
  }, [token, onAuthError]);

  const loadClientes = useCallback(async () => {
    try {
      // 1) primero probamos con el scope
      const scope = await apiGetUsuarioClientesScope(token);
      if (mountedRef.current && Array.isArray(scope) && scope.length > 0) {
        const normalizados = scope.map((row, idx) => ({
          id_cliente: row.id_cliente ?? row.id ?? idx + 1,
          nombre:
            row.razon_social ??
            row.nombre_fantasia ??
            row.nombre ??
            `Cliente ${row.id_cliente ?? idx + 1}`,
        }));
        setClientes(normalizados);
        setClienteSel(String(normalizados[0].id_cliente));
        return;
      }

      // 2) si no hay scope, vamos a todos los clientes
      const all = await apiGetClientes(token);
      if (mountedRef.current && Array.isArray(all) && all.length > 0) {
        const normalizados = all.map((row, idx) => ({
          id_cliente: row.id_cliente ?? row.id ?? idx + 1,
          nombre:
            row.razon_social ??
            row.nombre_fantasia ??
            row.nombre ??
            `Cliente ${row.id_cliente ?? idx + 1}`,
        }));
        setClientes(normalizados);
        setClienteSel(String(normalizados[0].id_cliente));
        return;
      }

      // 3) si tampoco hay clientes → dejamos vacío y que el form muestre input
      if (mountedRef.current) {
        setClientes([]);
        setClienteSel("");
      }
    } catch (err) {
      if (err.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      // si hay otro error, seguimos pero sin clientes
      if (mountedRef.current) setClientes([]);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    mountedRef.current = true;
    (async () => {
      setLoading(true);
      await Promise.all([loadProveedores(), loadClientes()]);
      if (mountedRef.current) setLoading(false);
    })();
    return () => {
      mountedRef.current = false;
    };
  }, [loadProveedores, loadClientes]);

  // =========================
  // submit
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const idClienteEnviar = clienteSel ? Number(clienteSel) : null;

    try {
      await apiCreateProveedor(token, {
        id_cliente: idClienteEnviar,
        razon_social: razon,
        cuit_nif: cuit || null,
        email: email || null,
        telefono: tel || null,
        estado: estado || "activo",
      });

      // limpiar
      setRazon("");
      setCuit("");
      setEmail("");
      setTel("");

      // recargar lista
      await loadProveedores();
    } catch (err) {
      if (err.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      setError(err.message || "No se pudo crear el proveedor");
    }
  };

  return (
    <div>
      <h3 style={{ marginBottom: "0.75rem" }}>Proveedores</h3>

      <form
        onSubmit={handleSubmit}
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
        {/* si HAY clientes → muestro select */}
        {clientes.length > 0 ? (
          <select
            value={clienteSel}
            onChange={(e) => setClienteSel(e.target.value)}
            style={inputStyle}
            required
          >
            {clientes.map((c) => (
              <option key={c.id_cliente} value={c.id_cliente}>
                {c.nombre}
              </option>
            ))}
          </select>
        ) : (
          // si NO hay clientes → pido id_cliente
          <input
            placeholder="ID cliente *"
            type="number"
            value={clienteSel}
            onChange={(e) => setClienteSel(e.target.value)}
            required
            style={inputStyle}
          />
        )}

        <input
          placeholder="Razón social *"
          value={razon}
          onChange={(e) => setRazon(e.target.value)}
          required
          style={inputStyle}
        />
        <input
          placeholder="CUIT / NIF"
          value={cuit}
          onChange={(e) => setCuit(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Teléfono"
          value={tel}
          onChange={(e) => setTel(e.target.value)}
          style={inputStyle}
        />
        <select value={estado} onChange={(e) => setEstado(e.target.value)} style={inputStyle}>
          <option value="activo">activo</option>
          <option value="inactivo">inactivo</option>
        </select>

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
        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {list.map((p) => (
            <div
              key={p.id_prov}
              style={{
                background: "rgba(15,23,42,0.45)",
                border: "1px solid rgba(148,163,184,0.04)",
                borderRadius: 14,
                padding: "0.6rem 0.65rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 500, fontSize: "0.78rem" }}>{p.razon_social}</div>
                <div
                  style={{
                    background:
                      p.estado === "activo" ? "rgba(34,197,94,0.12)" : "rgba(248,113,113,0.12)",
                    border:
                      p.estado === "activo"
                        ? "1px solid rgba(34,197,94,0.45)"
                        : "1px solid rgba(248,113,113,0.25)",
                    borderRadius: 999,
                    padding: "0.1rem 0.4rem",
                    fontSize: "0.6rem",
                  }}
                >
                  {p.estado}
                </div>
              </div>
              <div style={{ fontSize: "0.7rem", opacity: 0.7 }}>Cliente: {p.id_cliente}</div>
              {p.cuit_nif && (
                <div style={{ fontSize: "0.65rem", opacity: 0.6 }}>CUIT: {p.cuit_nif}</div>
              )}
              {(p.email || p.telefono) && (
                <div style={{ fontSize: "0.65rem", opacity: 0.55 }}>
                  {p.email ? p.email : ""} {p.telefono ? `· ${p.telefono}` : ""}
                </div>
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
