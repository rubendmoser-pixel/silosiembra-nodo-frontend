// src/pc/DesktopServidores.jsx
import { useEffect, useMemo, useState } from "react";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import { useToast } from "../ui/toast.jsx";
import { LuPlus, LuPencil } from "react-icons/lu";

// 🔗 Usa el cliente unificado
import {
  apiGetServidores as apiList,
  apiGetServidor as apiGetById,
  apiCreateServidor as apiCreate,
  apiUpdateServidor as apiPatch,
} from "../api";

/* =========================================================================
 * Formulario de Servidor (crear/editar) — UI estandarizada
 * ========================================================================= */
function ServidorForm({ mode, initial, onCancel, onSubmit, saving }) {
  const isEdit = mode === "edit";

  // Campos reales según tabla
  const [hostname, setHostname] = useState(initial?.hostname || "");
  const [rol, setRol] = useState(initial?.rol || "");
  const [ip, setIp] = useState(initial?.ip_actual || "");
  const [estado, setEstado] = useState(initial?.estado || "operativo");

  function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      // En CREATE NO mandamos qr_code: lo genera el backend
      hostname: hostname?.trim(),
      rol: rol?.trim(),
      ip_actual: ip?.trim() || null,
      estado: estado || "operativo",
    };

    if (!payload.hostname) return alert("Hostname es requerido");
    if (!payload.rol) return alert("Rol es requerido");

    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="col" style={{ gap: ".65rem" }}>
      {isEdit && (
        <div className="col" style={{ gap: 6 }}>
          <label style={{ opacity: 0.8 }}>QR</label>
          <div
            className="input"
            style={{ borderStyle: "dashed", background: "rgba(15,23,42,0.20)" }}
          >
            <code>{initial?.qr_code || "—"}</code>
          </div>
        </div>
      )}
      {isEdit && (
        <div className="col" style={{ gap: 6 }}>
          <label style={{ opacity: 0.8 }}>ID</label>
          <div
            className="input"
            style={{ borderStyle: "dashed", background: "rgba(15,23,42,0.20)" }}
          >
            #{initial?.id_servidor}
          </div>
        </div>
      )}

      <div className="col" style={{ gap: 6 }}>
        <label style={{ opacity: 0.8 }}>Hostname *</label>
        <input
          className="input"
          value={hostname}
          onChange={(e) => setHostname(e.target.value)}
          placeholder="srv-app-01"
        />
      </div>

      <div className="col" style={{ gap: 6 }}>
        <label style={{ opacity: 0.8 }}>Rol *</label>
        <input
          className="input"
          value={rol}
          onChange={(e) => setRol(e.target.value)}
          placeholder="app / db / proxy / etc"
        />
      </div>

      <div className="col" style={{ gap: 6 }}>
        <label style={{ opacity: 0.8 }}>IP actual</label>
        <input
          className="input"
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          placeholder="10.0.0.5"
        />
      </div>

      <div className="col" style={{ gap: 6 }}>
        <label style={{ opacity: 0.8 }}>Estado</label>
        <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="operativo">operativo</option>
          <option value="mantenimiento">mantenimiento</option>
          <option value="fuera_servicio">fuera_servicio</option>
        </select>
      </div>

      <div className="row" style={{ gap: 8, marginTop: 6 }}>
        <button type="submit" className="btn" disabled={!!saving}>
          {saving ? "Guardando…" : "Guardar"}
        </button>
        <button type="button" onClick={onCancel} className="btn-ghost" title="Cancelar">
          Cancelar
        </button>
      </div>
    </form>
  );
}

/* =========================================================================
 * Vista principal
 * ========================================================================= */
export default function DesktopServidores({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Modales
  const [openNew, setOpenNew] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [current, setCurrent] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const data = await apiList(token, { limit: 200, offset: 0 });
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al listar servidores");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.hostname, r.rol, r.qr_code, r.ip_actual, r.estado, r.id_servidor]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rows, search]);

  async function onClickEdit(id) {
    try {
      const data = await apiGetById(token, id);
      setCurrent(data);
      setOpenEdit(true);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({
        type: "error",
        title: "Error",
        message: e.message || "No se pudo cargar el servidor",
      });
    }
  }

  async function handleCreate(payload) {
    setSaving(true);
    try {
      await apiCreate(token, payload);
      setOpenNew(false);
      toast({ type: "success", title: "Servidor", message: "Creado correctamente" });
      await load();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({
        type: "error",
        title: "No se pudo crear",
        message: e.message || "Error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(payload) {
    if (!current?.id_servidor) return;
    setSaving(true);
    try {
      await apiPatch(token, current.id_servidor, payload);
      setOpenEdit(false);
      toast({ type: "success", title: "Servidor", message: "Actualizado" });
      await load();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({
        type: "error",
        title: "No se pudo actualizar",
        message: e.message || "Error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell
      title="Servidores"
      actions={
        <div className="row" style={{ alignItems: "center" }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por hostname, rol, QR, IP…"
          />
          <button onClick={() => setOpenNew(true)} className="btn" title="Crear servidor">
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <LuPlus size={18} />
              Nuevo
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
          }}
        >
          {err}
        </div>
      )}

      <SectionCard
        title="Listado"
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
                <th>ID</th>
                <th>QR</th>
                <th>Hostname</th>
                <th>Rol</th>
                <th>IP actual</th>
                <th>Estado</th>
                <th style={{ width: 110 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ opacity: 0.6, textAlign: "center" }}>
                    (sin resultados)
                  </td>
                </tr>
              )}

              {loading && (
                <tr>
                  <td colSpan={7} style={{ opacity: 0.7, textAlign: "center" }}>
                    Cargando…
                  </td>
                </tr>
              )}

              {!loading &&
                filtered.map((r) => (
                  <tr key={r.id_servidor}>
                    <td>#{r.id_servidor}</td>
                    <td>
                      <code>{r.qr_code}</code>
                    </td>
                    <td style={{ fontWeight: 600 }}>{r.hostname}</td>
                    <td>{r.rol}</td>
                    <td>{r.ip_actual || ""}</td>
                    <td>
                      <span
                        className={
                          "chip " +
                          (r.estado === "operativo"
                            ? "ok"
                            : r.estado === "mantenimiento"
                              ? "warn"
                              : "err")
                        }
                      >
                        {r.estado}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-ghost"
                        onClick={() => onClickEdit(r.id_servidor)}
                        title="Editar"
                        style={{ padding: ".3rem .55rem", borderRadius: 10 }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <LuPencil size={16} />
                          Editar
                        </span>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal: Nuevo */}
      {openNew && (
        <Modal onClose={() => setOpenNew(false)} title="Nuevo servidor">
          <ServidorForm
            mode="new"
            onCancel={() => setOpenNew(false)}
            onSubmit={handleCreate}
            saving={saving}
          />
        </Modal>
      )}

      {/* Modal: Editar */}
      {openEdit && current && (
        <Modal onClose={() => setOpenEdit(false)} title="Editar servidor">
          <ServidorForm
            mode="edit"
            initial={current}
            onCancel={() => setOpenEdit(false)}
            onSubmit={handleEdit}
            saving={saving}
          />
        </Modal>
      )}
    </PageShell>
  );
}
