// src/mobile/MobileRecepciones.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiGetRecepciones,
  apiCreateRecepcion,
  apiGetRecepcionDetalle,
  apiCreateRecepcionDetalle,
  apiGetDepositosAll,
  apiGetOC,
  apiGetInsumos,
} from "../api";

export default function MobileRecepciones({ token, onAuthError }) {
  const [receps, setReceps] = useState([]);
  const [selRecep, setSelRecep] = useState(null);
  const [detalle, setDetalle] = useState([]);

  const [depositos, setDepositos] = useState([]);
  const [ocs, setOCs] = useState([]);
  const [insumos, setInsumos] = useState([]);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // form cabecera
  const [uuidLocal, setUuidLocal] = useState("");
  const [depSel, setDepSel] = useState("");
  const [ocSel, setOcSel] = useState("");
  const [remito, setRemito] = useState("");
  const [qr, setQr] = useState("");

  // form detalle
  const [insumoSel, setInsumoSel] = useState("");
  const [qtyKg, setQtyKg] = useState("");
  const [costoUnit, setCostoUnit] = useState("");

  // evitar setState después del unmount
  const mountedRef = useRef(true);

  const loadDetalle = useCallback(
    async (uuid) => {
      try {
        const det = await apiGetRecepcionDetalle(token, uuid);
        if (!mountedRef.current) return;
        setDetalle(Array.isArray(det) ? det : [det]);
      } catch (e) {
        if (e.code === "AUTH_401") {
          onAuthError?.();
          return;
        }
        if (!mountedRef.current) return;
        setDetalle([]);
      }
    },
    [token, onAuthError]
  );

  const loadReceps = useCallback(async () => {
    try {
      const data = await apiGetRecepciones(token);
      if (!mountedRef.current) return;
      const rows = Array.isArray(data) ? data : [data];
      setReceps(rows);
      if (rows.length > 0) {
        setSelRecep(rows[0]);
        // cargo detalle del primero
        loadDetalle(rows[0].uuid_local);
      } else {
        setSelRecep(null);
        setDetalle([]);
      }
    } catch (e) {
      if (e.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      if (!mountedRef.current) return;
      setErr(e.message || "Error al listar recepciones");
    }
  }, [token, onAuthError, loadDetalle]);

  const loadDepositos = useCallback(async () => {
    try {
      const data = await apiGetDepositosAll(token);
      if (!mountedRef.current) return;
      const rows = Array.isArray(data) ? data : [data];
      setDepositos(rows);
      if (rows.length > 0) setDepSel(String(rows[0].id_deposito));
    } catch (e) {
      if (e.code === "AUTH_401") {
        onAuthError?.();
        return;
      }
      // silencioso como antes
    }
  }, [token, onAuthError]);

  const loadOCs = useCallback(async () => {
    try {
      const data = await apiGetOC(token);
      if (!mountedRef.current) return;
      setOCs(Array.isArray(data) ? data : [data]);
      // sin default: es opcional
    } catch (e) {
      if (e.code === "AUTH_401") {
        onAuthError?.();
      }
    }
  }, [token, onAuthError]);

  const loadInsumos = useCallback(async () => {
    try {
      const data = await apiGetInsumos(token);
      if (!mountedRef.current) return;
      const rows = Array.isArray(data) ? data : [data];
      setInsumos(rows);
      if (rows.length > 0) setInsumoSel(String(rows[0].id_insumo));
    } catch (e) {
      if (e.code === "AUTH_401") {
        onAuthError?.();
      }
    }
  }, [token, onAuthError]);

  // carga inicial
  useEffect(() => {
    mountedRef.current = true;
    (async () => {
      setLoading(true);
      await Promise.all([loadReceps(), loadDepositos(), loadOCs(), loadInsumos()]);
      if (mountedRef.current) setLoading(false);
    })();
    return () => {
      mountedRef.current = false;
    };
  }, [loadReceps, loadDepositos, loadOCs, loadInsumos]);

  // crear cabecera
  async function handleCreateCabecera(e) {
    e.preventDefault();
    setErr("");

    const ahora = new Date().toISOString().slice(0, 19).replace("T", " ");

    const payload = {
      uuid_local: uuidLocal || (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}`),
      uuid_oc: ocSel || null,
      id_deposito: depSel ? Number(depSel) : null,
      fecha_recep: ahora,
      remito_num: remito || null,
      qr_code: qr || null,
      // id_usuario_registra: backend por token
    };

    try {
      await apiCreateRecepcion(token, payload);
      await loadReceps();
      setUuidLocal("");
      setRemito("");
      setQr("");
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "No se pudo crear la recepción");
    }
  }

  // crear detalle
  async function handleCreateDetalle(e) {
    e.preventDefault();
    if (!selRecep) return;
    setErr("");

    const payload = {
      uuid_recep: selRecep.uuid_local,
      id_insumo: Number(insumoSel),
      qty_kg: Number(qtyKg),
      costo_unit_ars: costoUnit ? Number(costoUnit) : null,
    };

    try {
      await apiCreateRecepcionDetalle(token, payload);
      await loadDetalle(selRecep.uuid_local);
      setQtyKg("");
      setCostoUnit("");
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "No se pudo agregar el detalle");
    }
  }

  return (
    <div>
      <h3 style={{ marginBottom: "0.75rem" }}>Recepciones</h3>

      {/* form cabecera */}
      <form onSubmit={handleCreateCabecera} style={boxStyle}>
        <input
          placeholder="UUID (opcional)"
          value={uuidLocal}
          onChange={(e) => setUuidLocal(e.target.value)}
          style={inputStyle}
        />

        {depositos.length > 0 ? (
          <select
            value={depSel}
            onChange={(e) => setDepSel(e.target.value)}
            style={inputStyle}
            required
          >
            {depositos.map((d) => (
              <option key={d.id_deposito} value={d.id_deposito}>
                {d.codigo_dep} (sitio {d.id_sitio})
              </option>
            ))}
          </select>
        ) : (
          <input
            placeholder="ID depósito *"
            type="number"
            value={depSel}
            onChange={(e) => setDepSel(e.target.value)}
            required
            style={inputStyle}
          />
        )}

        {/* OC opcional */}
        <select value={ocSel} onChange={(e) => setOcSel(e.target.value)} style={inputStyle}>
          <option value="">(sin OC)</option>
          {ocs.map((oc) => (
            <option key={oc.uuid_local} value={oc.uuid_local}>
              {oc.qr_code || oc.uuid_local}
            </option>
          ))}
        </select>

        <input
          placeholder="Remito"
          value={remito}
          onChange={(e) => setRemito(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="QR (16) opcional"
          value={qr}
          onChange={(e) => setQr(e.target.value)}
          maxLength={16}
          style={inputStyle}
        />

        <button type="submit" style={btnStyle}>
          Guardar recepción
        </button>
      </form>

      {err && <p style={{ color: "#f43f5e", fontSize: "0.7rem", marginBottom: "0.5rem" }}>{err}</p>}

      {loading ? (
        <p style={{ opacity: 0.5 }}>Cargando...</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {receps.map((r) => (
            <div
              key={r.uuid_local}
              onClick={() => {
                setSelRecep(r);
                loadDetalle(r.uuid_local);
              }}
              style={{
                background:
                  selRecep && selRecep.uuid_local === r.uuid_local
                    ? "rgba(56,189,248,0.08)"
                    : "rgba(15,23,42,0.45)",
                border:
                  selRecep && selRecep.uuid_local === r.uuid_local
                    ? "1px solid rgba(56,189,248,0.55)"
                    : "1px solid rgba(148,163,184,0.04)",
                borderRadius: 14,
                padding: "0.6rem 0.65rem",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 500, fontSize: "0.78rem" }}>
                  {r.qr_code || r.uuid_local}
                </div>
                <div style={{ fontSize: "0.65rem", opacity: 0.5 }}>
                  {r.fecha_recep?.slice(0, 10)}
                </div>
              </div>
              <div style={{ fontSize: "0.7rem", opacity: 0.7 }}>Depósito: {r.id_deposito}</div>
              {r.remito_num && (
                <div style={{ fontSize: "0.65rem", opacity: 0.5 }}>Remito: {r.remito_num}</div>
              )}

              {/* detalle mini */}
              {selRecep && selRecep.uuid_local === r.uuid_local && (
                <div style={{ marginTop: "0.45rem" }}>
                  {detalle.length === 0 ? (
                    <p style={{ fontSize: "0.6rem", opacity: 0.4 }}>(sin detalle)</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: "1rem" }}>
                      {detalle.map((d) => (
                        <li key={`${d.id_insumo}-${d.qty_kg}-${d.costo_unit_ars ?? "0"}`} style={{ fontSize: "0.6rem" }}>
                          insumo {d.id_insumo} · {d.qty_kg} kg · ${d.costo_unit_ars ?? "-"}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* form detalle */}
                  <form
                    onSubmit={handleCreateDetalle}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.35rem",
                      marginTop: "0.4rem",
                    }}
                  >
                    {insumos.length > 0 ? (
                      <select
                        value={insumoSel}
                        onChange={(e) => setInsumoSel(e.target.value)}
                        style={inputStyle}
                        required
                      >
                        {insumos.map((i) => (
                          <option key={i.id_insumo} value={i.id_insumo}>
                            {i.codigo_ins}
                            {i.descripcion ? ` - ${i.descripcion}` : ""}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        placeholder="ID insumo *"
                        type="number"
                        value={insumoSel}
                        onChange={(e) => setInsumoSel(e.target.value)}
                        style={inputStyle}
                        required
                      />
                    )}
                    <input
                      placeholder="Cantidad kg *"
                      type="number"
                      step="0.001"
                      value={qtyKg}
                      onChange={(e) => setQtyKg(e.target.value)}
                      style={inputStyle}
                      required
                    />
                    <input
                      placeholder="Costo unit ARS"
                      type="number"
                      step="0.0001"
                      value={costoUnit}
                      onChange={(e) => setCostoUnit(e.target.value)}
                      style={inputStyle}
                    />
                    <button type="submit" style={btnSmall}>
                      + línea
                    </button>
                  </form>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const boxStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "0.5rem",
  marginBottom: "1rem",
  background: "rgba(15,23,42,0.35)",
  border: "1px solid rgba(148,163,184,0.05)",
  borderRadius: 16,
  padding: "0.75rem",
};

const inputStyle = {
  background: "rgba(15,23,42,0.25)",
  border: "1px solid rgba(148,163,184,0.18)",
  borderRadius: 10,
  padding: "0.4rem 0.6rem",
  color: "white",
  fontSize: "0.78rem",
};

const btnStyle = {
  background: "linear-gradient(135deg, #f97316, #fb7185)",
  border: "none",
  borderRadius: 999,
  padding: "0.45rem 0.4rem",
  color: "white",
  fontWeight: 500,
  fontSize: "0.8rem",
};

const btnSmall = {
  background: "rgba(56,189,248,0.16)",
  border: "1px solid rgba(56,189,248,0.4)",
  borderRadius: 999,
  padding: "0.25rem 0.4rem",
  color: "white",
  fontSize: "0.65rem",
};
