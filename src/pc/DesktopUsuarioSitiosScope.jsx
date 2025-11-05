// src/pc/DesktopUsuarioSitiosScope.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import { useToast } from "../ui/toast.jsx";
import { LuPlus, LuSearch, LuTrash2, LuPencil } from "react-icons/lu";

import {
  apiGetUsuarioSitiosScope,
  apiCreateUsuarioSitioScope,
  apiDeleteUsuarioSitioScope,
  apiGetUsuarios,
  apiGetSitios,
} from "../api";

/* ============================
 * Helpers de UI (label/inputs)
 * ============================ */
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

/* Autocomplete simple con el mismo look que el resto */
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

/* ============================
 * Modal: Crear vínculo
 * ============================ */
function VinculoCreateModal({
  onClose,
  onSaved,
  token,
  onAuthError,
  optionsUsuarios,
  usuariosLoading,
  optionsSitios,
  sitiosLoading,
  toast,
}) {
  const [saving, setSaving] = useState(false);
  const [idUsuario, setIdUsuario] = useState("");
  const [idSitio, setIdSitio] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!idUsuario) return alert("Seleccioná un usuario.");
    if (!idSitio) return alert("Seleccioná un sitio.");

    setSaving(true);
    try {
      await apiCreateUsuarioSitioScope(token, {
        id_usuario: Number(idUsuario),
        id_sitio: Number(idSitio),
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
      title="Nuevo alcance usuario ↔ sitio"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-ghost"
            style={{ borderRadius: 10, padding: "0.55rem 0.95rem", marginRight: 8 }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving || !idUsuario || !idSitio}
            className="btn"
            style={{ borderRadius: 999, padding: "0.6rem 1.05rem" }}
          >
            {saving ? "Guardando..." : "Crear"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.8rem" }}>
        <AutoSelect
          label="Usuario *"
          value={idUsuario}
          onChange={setIdUsuario}
          options={optionsUsuarios}
          loading={usuariosLoading}
          placeholder="Buscar por email, username, ID…"
          renderLine={(u) => `[${u._value}] ${u.username} — ${u.email}`}
        />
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
      </form>
    </Modal>
  );
}

/* ============================
 * Modal: Editar vínculo (create new + delete old)
 * ============================ */
function VinculoEditModal({
  onClose,
  onSaved,
  token,
  onAuthError,
  optionsUsuarios,
  usuariosLoading,
  optionsSitios,
  sitiosLoading,
  toast,
  initial, // { id_usuario, usuario_username, usuario_email, id_sitio, nombre_sitio }
}) {
  const [saving, setSaving] = useState(false);
  const [idUsuario, setIdUsuario] = useState(String(initial?.id_usuario ?? ""));
  const [idSitio, setIdSitio] = useState(String(initial?.id_sitio ?? ""));

  async function handleSubmit(e) {
    e.preventDefault();
    if (!idUsuario) return alert("Seleccioná un usuario.");
    if (!idSitio) return alert("Seleccioná un sitio.");

    const same =
      String(initial?.id_usuario) === String(idUsuario) &&
      String(initial?.id_sitio) === String(idSitio);
    if (same) return onClose?.(); // no hay cambios

    setSaving(true);
    try {
      // 1) crear nuevo
      await apiCreateUsuarioSitioScope(token, {
        id_usuario: Number(idUsuario),
        id_sitio: Number(idSitio),
      });

      // 2) borrar viejo
      await apiDeleteUsuarioSitioScope(token, {
        id_usuario: initial.id_usuario,
        id_sitio: initial.id_sitio,
      });

      toast({ type: "success", title: "Vínculo actualizado" });
      onSaved?.();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      const msg = String(e.message || e);
      toast({ type: "error", title: "No se pudo actualizar", message: msg });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Editar alcance usuario ↔ sitio"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-ghost"
            style={{ borderRadius: 10, padding: "0.55rem 0.95rem", marginRight: 8 }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving || !idUsuario || !idSitio}
            className="btn"
            style={{ borderRadius: 999, padding: "0.6rem 1.05rem" }}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.8rem" }}>
        <AutoSelect
          label="Usuario *"
          value={idUsuario}
          onChange={setIdUsuario}
          options={optionsUsuarios}
          loading={usuariosLoading}
          placeholder="Buscar por email, username, ID…"
          renderLine={(u) => `[${u._value}] ${u.username} — ${u.email}`}
        />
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
      </form>
    </Modal>
  );
}

/* ============================
 * Vista principal
 * ============================ */
export default function DesktopUsuarioSitiosScope({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  // listado
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // datos para autocompletes
  const [usuarios, setUsuarios] = useState([]);
  const [sitios, setSitios] = useState([]);
  const [usuariosLoading, setUsuariosLoading] = useState(false);
  const [sitiosLoading, setSitiosLoading] = useState(false);

  // modal: crear
  const [openNew, setOpenNew] = useState(false);

  // modal: editar
  const [editRow, setEditRow] = useState(null); // row a editar

  // confirmación de eliminación
  const [deleteRow, setDeleteRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadScopes() {
    setLoading(true);
    setErr("");
    try {
      const data = await apiGetUsuarioSitiosScope(token, { limit: 500, offset: 0 });
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al listar alcances");
    } finally {
      setLoading(false);
    }
  }

  async function loadForSelectors() {
    setUsuariosLoading(true);
    setSitiosLoading(true);
    try {
      const [us, si] = await Promise.all([
        apiGetUsuarios(token),
        apiGetSitios(token, { limit: 500, offset: 0 }),
      ]);
      setUsuarios(
        (Array.isArray(us) ? us : []).map((u) => ({
          _value: u.id_usuario,
          id_usuario: u.id_usuario,
          username: u.username,
          email: u.email,
        }))
      );
      setSitios(
        (Array.isArray(si) ? si : []).map((s) => ({
          _value: s.id_sitio,
          id_sitio: s.id_sitio,
          id_cliente: s.id_cliente,
          nombre_sitio: s.nombre_sitio,
          qr_code: s.qr_code,
        }))
      );
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({
        type: "error",
        title: "Carga de datos",
        message: "No se pudieron cargar usuarios/sitios",
      });
    } finally {
      setUsuariosLoading(false);
      setSitiosLoading(false);
    }
  }

  useEffect(() => {
    loadScopes();
    loadForSelectors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      [r.id_usuario, r.usuario_email, r.usuario_username, r.id_sitio, r.nombre_sitio]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    );
  }, [rows, q]);

  async function confirmDelete() {
    if (!deleteRow) return;
    setDeleting(true);
    try {
      await apiDeleteUsuarioSitioScope(token, {
        id_usuario: deleteRow.id_usuario,
        id_sitio: deleteRow.id_sitio,
      });
      toast({ type: "success", title: "Eliminado", message: "Vínculo eliminado" });
      setDeleteRow(null);
      await loadScopes();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Error", message: String(e.message || e) });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageShell
      title="Usuario ↔ Sitios (Scope)"
      actions={
        <div className="row" style={{ alignItems: "center" }}>
          <SearchBar value={q} onChange={setQ} placeholder="Buscar por usuario o sitio…" />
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
        title="Vínculos"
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
                <th>Usuario (ID)</th>
                <th>Sitio (ID)</th>
                <th style={{ width: 170, textAlign: "left" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ textAlign: "center", opacity: 0.6 }}>
                    {loading ? "Cargando…" : "Sin vínculos"}
                  </td>
                </tr>
              )}
              {filtered.map((r, idx) => (
                <tr key={`${r.id_usuario}-${r.id_sitio}-${idx}`}>
                  <td>
                    #{r.id_usuario} — <strong>{r.usuario_username}</strong> (
                    <code>{r.usuario_email}</code>)
                  </td>
                  <td>
                    #{r.id_sitio} — <strong>{r.nombre_sitio}</strong>
                  </td>
                  <td>
                    <div className="row" style={{ gap: 8 }}>
                      <button
                        className="btn-ghost"
                        title="Editar vínculo"
                        onClick={() => setEditRow(r)}
                        style={{ padding: ".3rem .55rem", borderRadius: 10 }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <LuPencil size={16} />
                          Editar
                        </span>
                      </button>
                      <button
                        className="btn-ghost"
                        title="Eliminar vínculo"
                        onClick={() => setDeleteRow(r)}
                        style={{
                          padding: ".3rem .55rem",
                          borderRadius: 10,
                          background: "rgba(239,68,68,0.08)",
                          borderColor: "rgba(239,68,68,0.45)",
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <LuTrash2 size={16} />
                          Eliminar
                        </span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal: Nuevo vínculo */}
      {openNew && (
        <VinculoCreateModal
          onClose={() => setOpenNew(false)}
          onSaved={async () => {
            setOpenNew(false);
            await loadScopes();
          }}
          token={token}
          onAuthError={onAuthError}
          optionsUsuarios={usuarios}
          usuariosLoading={usuariosLoading}
          optionsSitios={sitios}
          sitiosLoading={sitiosLoading}
          toast={toast}
        />
      )}

      {/* Modal: Editar vínculo */}
      {editRow && (
        <VinculoEditModal
          onClose={() => setEditRow(null)}
          onSaved={async () => {
            setEditRow(null);
            await loadScopes();
          }}
          token={token}
          onAuthError={onAuthError}
          optionsUsuarios={usuarios}
          usuariosLoading={usuariosLoading}
          optionsSitios={sitios}
          sitiosLoading={sitiosLoading}
          toast={toast}
          initial={editRow}
        />
      )}

      {/* Confirmación de eliminación (estándar rojo) */}
      <ConfirmDialog
        open={!!deleteRow}
        onClose={() => !deleting && setDeleteRow(null)}
        tone="danger"
        title="Eliminar vínculo"
        message={
          deleteRow
            ? `¿Querés eliminar el alcance usuario ↔ sitio?\nUsuario #${deleteRow.id_usuario} (${deleteRow.usuario_username})\nSitio #${deleteRow.id_sitio} (${deleteRow.nombre_sitio})`
            : "¿Querés eliminar este vínculo?"
        }
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        confirming={deleting}
        onCancel={() => setDeleteRow(null)}
        onConfirm={confirmDelete}
      />
    </PageShell>
  );
}
