// src/mobile/MobileOC.jsx
import { useCallback, useEffect, useState } from "react";
import {
  apiGetOC,
  apiCreateOC,
  apiGetOCDetalle,
  apiGetUsuarioClientesScope,
  apiGetClientes,
  apiGetProveedores,
} from "../api";

export default function MobileOC({ token, onAuthError }) {
  const [ocs, setOcs] = useState([]);
  const [selOC, setSelOC] = useState(null);
  const [detalle, setDetalle] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // combos
  const [clientes, setClientes] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [clienteSel, setClienteSel] = useState("");
  const [provSel, setProvSel] = useState("");

  // form
  const [uuidLocal, setUuidLocal] = useState("");
  const [fechaOC, setFechaOC] = useState("");
  const [estado, setEstado] = useState("emitida");
  const [qrCode, setQrCode] = useState("");

  /* ======================
   * loaders (memoizados)
   * ====================== */
  const loadDetalle = useCallback(
    async (uuid) => {
      try {
        const det = await apiGetOCDetalle(token, uuid);
        setDetalle(det);
      } catch (e) {
        if (e.code === "AUTH_401") return onAuthError?.();
        setDetalle([]);
      }
    },
    [token, onAuthError]
  );

  const loadOC = useCallback(async () => {
    try {
      const data = await apiGetOC(token);
      setOcs(data);
      if (Array.isArray(data) && data.length > 0) {
        setSelOC(data[0]);
        loadDetalle(data[0].uuid_local);
      } else {
        setSelOC(null);
        setDetalle([]);
      }
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al cargar OCs");
    }
  }, [token, onAuthError, loadDetalle]);

  const loadClientesForUser = useCallback(async () => {
    // 1) intentar por scope usuario→clientes
    try {
      const scope = await apiGetUsuarioClientesScope(token);
      if (Array.isArray(scope) && scope.length > 0) {
        const norm = scope.map((r, idx) => ({
          id_cliente: r.id_cliente ?? r.id ?? idx + 1,
          nombre:
            r.razon_social ??
            r.nombre_fantasia ??
            r.nombre ??
            `Cliente ${r.id_cliente ?? idx + 1}`,
        }));
        setClientes(norm);
        setClienteSel(String(norm[0].id_cliente));
        return;
      }
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      // continúa a fallback
    }

    // 2) fallback: todos los clientes
    try {
      const all = await apiGetClientes(token);
      if (Array.isArray(all) && all.length > 0) {
        const norm = all.map((r, idx) => ({
          id_cliente: r.id_cliente ?? r.id ?? idx + 1,
          nombre:
            r.razon_social ??
            r.nombre_fantasia ??
            r.nombre ??
            `Cliente ${r.id_cliente ?? idx + 1}`,
        }));
        setClientes(norm);
        setClienteSel(String(norm[0].id_cliente));
      }
    } catch {
      // noop
    }
  }, [token, onAuthError]);

  const loadProveedoresForUser = useCallback(async () => {
    try {
      const provs = await apiGetProveedores(token);
      if (Array.isArray(provs) && provs.length > 0) {
        setProveedores(provs);
        setProvSel(String(provs[0].id_prov));
      }
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
    }
  }, [token, onAuthError]);

  /* ======================
   * carga inicial
   * ====================== */
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        await Promise.all([loadOC(), loadClientesForUser(), loadProveedoresForUser()]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadOC, loadClientesForUser, loadProveedoresForUser]);

  /* ======================
   * crear OC
   * ====================== */
  async function handleCreate(e) {
    e.preventDefault();
    setErr("");

    // la tabla tiene DATE → yyyy-mm-dd
    const hoy = new Date().toISOString().slice(0, 10);

    const payload = {
      uuid_local: uuidLocal || (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}`),
      id_cliente: clienteSel ? Number(clienteSel) : null,
      id_prov: provSel ? Number(provSel) : null,
      fecha_oc: fechaOC || hoy,
      estado: estado,
      qr_code: qrCode || null,
    };

    try {
      await apiCreateOC(token, payload);
      await loadOC(); // recargar
      setUuidLocal("");
      setQrCode("");
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al crear OC");
    }
  }

  return (
    <div>
      <h3 style={{ marginBottom: "0.75rem" }}>Órdenes de compra</h3>

      {/* form crear OC */}
      <form
        onSubmit={handleCreate}
        style={{
          background: "rgba(15,23,42,0.35)",
          border: "1px solid rgba(148,163,184,0.05)",
          borderRadius: 16,
          padding: "0.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.5rem",
          marginBottom: "1rem",
        }}
      >
        <input
          placeholder="UUID local (opcional)"
          value={uuidLocal}
          onChange={(e) => setUuidLocal(e.target.value)}
          style={inputStyle}
        />

        {clientes.length > 0 ? (
          <select
            value={clienteSel}
            onChange={(e) => setClienteSel(e.target.value)}
            style={inputStyle}
          >
            {clientes.map((c) => (
              <option key={c.id_cliente} value={c.id_cliente}>
                {c.nombre}
              </option>
            ))}
          </select>
        ) : (
          <input
            placeholder="ID cliente *"
            type="number"
            value={clienteSel}
            onChange={(e) => setClienteSel(e.target.value)}
            style={inputStyle}
            required
          />
        )}

        {proveedores.length > 0 ? (
          <select value={provSel} onChange={(e) => setProvSel(e.target.value)} style={inputStyle}>
            {proveedores.map((p) => (
              <option key={p.id_prov} value={p.id_prov}>
                {p.razon_social}
              </option>
            ))}
          </select>
        ) : (
          <input
            placeholder="ID proveedor *"
            type="number"
            value={provSel}
            onChange={(e) => setProvSel(e.target.value)}
            style={inputStyle}
            required
          />
        )}

        <input
          type="date"
          value={fechaOC}
          onChange={(e) => setFechaOC(e.target.value)}
          style={inputStyle}
        />

        <select value={estado} onChange={(e) => setEstado(e.target.value)} style={inputStyle}>
          <option value="emitida">emitida</option>
          <option value="recibida">recibida</option>
          <option value="cerrada">cerrada</option>
          <option value="anulada">anulada</option>
        </select>

        <input
          placeholder="QR (16) opcional"
          value={qrCode}
          onChange={(e) => setQrCode(e.target.value)}
          maxLength={16}
          style={inputStyle}
        />

        <button
          type="submit"
          style={{
            background: "linear-gradient(135deg, #14b8a6, #0ea5e9)",
            border: "none",
            borderRadius: 999,
            padding: "0.45rem 0.4rem",
            color: "white",
            fontWeight: 500,
            fontSize: "0.8rem",
          }}
        >
          Guardar OC
        </button>
      </form>

      {err && <p style={{ color: "#f43f5e", fontSize: "0.7rem", marginBottom: "0.5rem" }}>{err}</p>}

      {loading ? (
        <p style={{ opacity: 0.5 }}>Cargando...</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {ocs.map((oc) => (
            <div
              key={oc.uuid_local}
              onClick={() => {
                setSelOC(oc);
                loadDetalle(oc.uuid_local);
              }}
              style={{
                background:
                  selOC && selOC.uuid_local === oc.uuid_local
                    ? "rgba(56,189,248,0.08)"
                    : "rgba(15,23,42,0.45)",
                border:
                  selOC && selOC.uuid_local === oc.uuid_local
                    ? "1px solid rgba(56,189,248,0.55)"
                    : "1px solid rgba(148,163,184,0.04)",
                borderRadius: 14,
                padding: "0.6rem 0.65rem",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 500, fontSize: "0.78rem" }}>
                  {oc.qr_code || oc.uuid_local}
                </div>
                <div
                  style={{
                    background:
                      oc.estado === "emitida"
                        ? "rgba(59,130,246,0.15)"
                        : oc.estado === "recibida"
                        ? "rgba(34,197,94,0.15)"
                        : "rgba(248,113,113,0.15)",
                    border:
                      oc.estado === "emitida"
                        ? "1px solid rgba(59,130,246,0.4)"
                        : oc.estado === "recibida"
                        ? "1px solid rgba(34,197,94,0.4)"
                        : "1px solid rgba(248,113,113,0.35)",
                    borderRadius: 999,
                    padding: "0.1rem 0.4rem",
                    fontSize: "0.6rem",
                  }}
                >
                  {oc.estado}
                </div>
              </div>
              <div style={{ fontSize: "0.7rem", opacity: 0.7 }}>
                Cliente: {oc.id_cliente} · Prov: {oc.id_prov}
              </div>
              <div style={{ fontSize: "0.65rem", opacity: 0.45 }}>{oc.fecha_oc}</div>

              {/* detalle mini */}
              {selOC && selOC.uuid_local === oc.uuid_local && (
                <div style={{ marginTop: "0.4rem" }}>
                  {detalle.length === 0 ? (
                    <p style={{ fontSize: "0.6rem", opacity: 0.4 }}>(sin detalle)</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: "1rem" }}>
                      {detalle.map((d) => (
                        <li key={d.id_insumo} style={{ fontSize: "0.6rem" }}>
                          insumo {d.id_insumo} · {d.qty_kg} kg · ${d.precio_unit_ars ?? "-"}
                        </li>
                      ))}
                    </ul>
                  )}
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
