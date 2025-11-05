// src/pc/DesktopSitiosServidores.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import { useToast } from "../ui/toast.jsx";
import {
  apiGetSitiosServidores,
  apiCreateSitioServidor,
  apiGetSitios,
  apiGetServidores,
  apiCloseSitioServidor,
} from "../api";
import { LuPlus, LuSearch } from "react-icons/lu";

/* ===========================
 * Helpers UI (estandar)
 * =========================== */
function Label({ children }) {
  return <label style={{ fontSize: "0.75rem", opacity: 0.75, marginBottom: 2 }}>{children}</label>;
}
const inputStyle = {
  background: "rgba(15,23,42,0.25)",
  border: "1px solid rgba(148,163,184,0.35)",
  borderRadius: 10,
  padding: "0.45rem 0.6rem",
  color: "white",
  fontSize: "0.9rem",
  outline: "none",
};

/* Autocomplete simple (igual estilo que otros campos) */
function AutoSelect({ label, value, onChange, options, loading, renderLine, placeholder }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrapRef = useRef(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const base = Array.isArray(options) ? options : [];
    if (!term) return base;
    return base.filter((o) => renderLine(o).toLowerCase().includes(term));
  }, [q, options, renderLine]);

  const selectedText = useMemo(() => {
    if (!value) return "";
    const found = (options || []).find((o) => String(o._value) === String(value));
    return found ? renderLine(found) : "";
  }, [options, value, renderLine]);

  useEffect(() => {
    const onClick = (e) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <Label>{label}</Label>
      <div
        style={{ ...inputStyle, display: "flex", alignItems: "center", gap: 8, cursor: "text" }}
        onClick={() => setOpen(true)}
        title="Escribí para filtrar"
      >
        <LuSearch style={{ opacity: 0.7 }} />
        <input
          value={open ? q : selectedText}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={loading ? "Cargando..." : placeholder || "Buscar..."}
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            color: "white",
            fontSize: "0.9rem",
            width: "100%",
          }}
        />
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            marginTop: 6,
            background: "rgba(2,6,23,0.98)",
            border: "1px solid rgba(148,163,184,0.25)",
            borderRadius: 10,
            boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
            maxHeight: 260,
            overflowY: "auto",
            zIndex: 50,
          }}
        >
          {loading && <div style={{ padding: "0.55rem 0.7rem", opacity: 0.8 }}>Cargando…</div>}
          {!loading && filtered.length === 0 && (
            <div style={{ padding: "0.55rem 0.7rem", opacity: 0.6 }}>Sin resultados</div>
          )}
          {!loading &&
            filtered.map((o) => (
              <button
                key={o._value}
                onClick={() => {
                  onChange(o._value);
                  setOpen(false);
                  setQ("");
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: "transparent",
                  border: "none",
                  padding: "0.55rem 0.7rem",
                  cursor: "pointer",
                  color: "white",
                  borderBottom: "1px solid rgba(148,163,184,0.08)",
                }}
              >
                {renderLine(o)}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

/* ===========================
 * Modal de creación vínculo
 * =========================== */
function VinculoCreateModal({
  onClose,
  onSaved,
  token,
  onAuthError,
  optionsSitios,
  sitiosLoading,
  optionsServ,
  servLoading,
  toast,
}) {
  const [idSitio, setIdSitio] = useState("");
  const [idServidor, setIdServidor] = useState("");
  const [saving, setSaving] = useState(false); // ← FALTABA

  async function handleSubmit(e) {
    e.preventDefault();
    if (!idSitio) return alert("Seleccioná un sitio.");
    if (!idServidor) return alert("Seleccioná un servidor.");

    setSaving(true);
    try {
      await apiCreateSitioServidor(token, {
        id_sitio: Number(idSitio),
        id_servidor: Number(idServidor),
      });
      toast({ type: "success", title: "Vínculo creado" });
      onSaved?.();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Error", message: String(e.message || e) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Nuevo vínculo sitio ↔ servidor"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost"
            disabled={saving}
            style={{ borderRadius: 10, padding: "0.55rem 0.95rem", marginRight: 8 }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving || !idSitio || !idServidor}
            className="btn"
            style={{ borderRadius: 999, padding: "0.6rem 1.05rem" }}
          >
            {saving ? "Guardando…" : "Crear"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.8rem" }}>
        <AutoSelect
          label="Sitio *"
          value={idSitio}
          onChange={setIdSitio}
          options={optionsSitios}
          loading={sitiosLoading}
          placeholder="Buscar por nombre, dirección, ID…"
          renderLine={(s) =>
            `[${s._value}] ${s.nombre_sitio} — cliente #${s.id_cliente} — QR ${s.qr_code || "—"}`
          }
        />
        <AutoSelect
          label="Servidor *"
          value={idServidor}
          onChange={setIdServidor}
          options={optionsServ}
          loading={servLoading}
          placeholder="Buscar por hostname, rol, QR…"
          renderLine={(srv) =>
            `[${srv._value}] ${srv.hostname} — rol ${srv.rol} — QR ${srv.qr_code || "—"}`
          }
        />
      </form>
    </Modal>
  );
}

/* ===========================
 * Vista principal
 * =========================== */
export default function DesktopSitiosServidores({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // datos para autocompletes
  const [sitios, setSitios] = useState([]);
  const [srv, setSrv] = useState([]);
  const [sitiosLoading, setSitiosLoading] = useState(false);
  const [servLoading, setServLoading] = useState(false);

  // modal
  const [openNew, setOpenNew] = useState(false);

  async function loadVinculos() {
    setLoading(true);
    setErr("");
    try {
      const data = await apiGetSitiosServidores(token, { limit: 500, offset: 0 });
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al listar vínculos");
    } finally {
      setLoading(false);
    }
  }

  async function loadForSelectors() {
    setSitiosLoading(true);
    setServLoading(true);
    try {
      const [s, servers] = await Promise.all([
        apiGetSitios(token, { limit: 500, offset: 0 }),
        apiGetServidores(token, { limit: 500, offset: 0 }),
      ]);

      // normalizamos con _value (id) y campos clave
      setSitios(
        (Array.isArray(s) ? s : []).map((x) => ({
          _value: x.id_sitio,
          id_sitio: x.id_sitio,
          id_cliente: x.id_cliente,
          qr_code: x.qr_code,
          nombre_sitio: x.nombre_sitio,
          direccion: x.direccion,
        }))
      );
      setSrv(
        (Array.isArray(servers) ? servers : []).map((x) => ({
          _value: x.id_servidor,
          id_servidor: x.id_servidor,
          hostname: x.hostname,
          rol: x.rol,
          qr_code: x.qr_code,
        }))
      );
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({
        type: "error",
        title: "Carga de datos",
        message: "No se pudieron cargar sitios/servidores",
      });
    } finally {
      setSitiosLoading(false);
      setServLoading(false);
    }
  }

  useEffect(() => {
    loadVinculos();
    loadForSelectors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      [r.id_sitio, r.nombre_sitio, r.id_servidor, r.hostname, r.rol, r.valido_desde, r.valido_hasta]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    );
  }, [rows, q]);

  async function handleClose(row) {
    try {
      await apiCloseSitioServidor(token, {
        id_sitio: row.id_sitio,
        id_servidor: row.id_servidor,
        // Pasamos valido_desde para identificar con precisión
        valido_desde: row.valido_desde,
      });
      toast({ type: "success", title: "Vínculo cerrado" });
      await loadVinculos();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Error", message: String(e.message || e) });
    }
  }

  return (
    <PageShell
      title="Sitios ↔ Servidores"
      actions={
        <div className="row" style={{ alignItems: "center" }}>
          <SearchBar value={q} onChange={setQ} placeholder="Buscar por sitio, servidor o rol…" />
          <button
            onClick={() => setOpenNew(true)}
            className="btn"
            style={{ borderRadius: 999, padding: "0.5rem 0.9rem" }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <LuPlus size={16} />
              Nuevo vínculo
            </span>
          </button>
        </div>
      }
    >
      <ToastHost />

      {err && (
        <div
          style={{
            background: "rgba(239,68,68,0.12)",
            border: "1px solid rgba(239,68,68,0.35)",
            color: "#fff",
            borderRadius: 10,
            padding: "8px 10px",
            marginBottom: 12,
            fontSize: "0.84rem",
          }}
        >
          {err}
        </div>
      )}

      <SectionCard
        title="Vínculos vigentes"
        extra={
          <span style={{ fontSize: "0.72rem", opacity: 0.65 }}>
            {loading ? "Cargando…" : `${filtered.length} registro(s)`}
          </span>
        }
      >
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <Th>Sitio (ID)</Th>
                <Th>Servidor (ID)</Th>
                <Th>Rol</Th>
                <Th>Válido desde</Th>
                <Th>Válido hasta</Th>
                <Th>Acciones</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <Td colSpan={6} style={{ textAlign: "center", opacity: 0.6 }}>
                    {loading ? "Cargando…" : "Sin vínculos vigentes"}
                  </Td>
                </tr>
              )}
              {filtered.map((r, idx) => (
                <tr key={`${r.id_sitio}-${r.id_servidor}-${String(r.valido_desde)}-${idx}`}>
                  <Td>
                    #{r.id_sitio} — <strong>{r.nombre_sitio}</strong>
                  </Td>
                  <Td>
                    #{r.id_servidor} — <code>{r.hostname}</code>
                  </Td>
                  <Td>
                    <span
                      className={`chip ${r.rol ? "ok" : ""}`}
                      title="Rol asignado al servidor en este sitio"
                    >
                      {r.rol || "—"}
                    </span>
                  </Td>
                  <Td>{r.valido_desde}</Td>
                  <Td>{r.valido_hasta || "—"}</Td>
                  <Td>
                    <button
                      className="btn-ghost"
                      onClick={() => handleClose(r)}
                      title="Cerrar vínculo (setea válido_hasta)"
                      style={{ padding: ".3rem .55rem", borderRadius: 10 }}
                    >
                      Cerrar
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {openNew && (
        <VinculoCreateModal
          onClose={() => setOpenNew(false)}
          onSaved={async () => {
            setOpenNew(false);
            await loadVinculos();
          }}
          token={token}
          onAuthError={onAuthError}
          optionsSitios={sitios}
          sitiosLoading={sitiosLoading}
          optionsServ={srv}
          servLoading={servLoading}
          toast={toast}
        />
      )}
    </PageShell>
  );
}

/* ===========================
 * Celditas tabla (mismo estilo)
 * =========================== */
function Th({ children }) {
  return (
    <th
      style={{
        textAlign: "left",
        padding: "0.6rem 0.6rem",
        fontSize: "0.82rem",
        color: "white",
        background: "rgba(15,23,42,0.4)",
      }}
    >
      {children}
    </th>
  );
}
function Td({ children, colSpan, style }) {
  return (
    <td
      colSpan={colSpan}
      style={{
        padding: "0.55rem 0.6rem",
        borderTop: "1px solid rgba(148,163,184,0.06)",
        fontSize: "0.9rem",
        color: "rgba(255,255,255,0.92)",
        verticalAlign: "middle",
        ...style,
      }}
    >
      {children}
    </td>
  );
}
