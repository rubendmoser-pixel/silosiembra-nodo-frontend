// src/pc/DesktopUsuarioClientesScope.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import { useToast } from "../ui/toast.jsx";
import { LuPlus, LuPencil, LuTrash2, LuSearch } from "react-icons/lu";

import {
  apiGetUsuarioClientesScope,
  apiCreateUsuarioClienteScope,
  apiDeleteUsuarioClienteScope,
  apiGetUsuarios,
  apiGetClientes,
} from "../api";

/* =========================
 * Helpers UI
 * ======================= */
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

function Field({ label, children }) {
  return (
    <div className="col" style={{ gap: 6 }}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/* Autocomplete genérico (igual al usado en otras vistas) */
function AutoSelect({ label, value, onChange, options, loading, getText, placeholder }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrapRef = useRef(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const base = Array.isArray(options) ? options : [];
    if (!term) return base;
    return base.filter((o) => getText(o).toLowerCase().includes(term));
  }, [q, options, getText]);

  const selectedText = useMemo(() => {
    if (!value) return "";
    const found = (options || []).find((o) => String(o._value) === String(value));
    return found ? getText(found) : "";
  }, [options, value, getText]);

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
                {getText(o)}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

/* =========================
 * Modales
 * ======================= */
function ScopeCreateModal({
  onClose,
  onSaved,
  token,
  onAuthError,
  toast,
  usuarios,
  clientes,
  usersLoading,
  clientsLoading,
}) {
  const [saving, setSaving] = useState(false);
  const [idUsuario, setIdUsuario] = useState("");
  const [idCliente, setIdCliente] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!idUsuario) return alert("Seleccioná un usuario.");
    if (!idCliente) return alert("Seleccioná un cliente.");
    setSaving(true);
    try {
      await apiCreateUsuarioClienteScope(token, {
        id_usuario: Number(idUsuario),
        id_cliente: Number(idCliente),
      });
      toast({ type: "success", title: "Scope", message: "Asignado correctamente" });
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
      title="Asignar cliente a usuario"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button
            type="submit"
            className="btn"
            onClick={handleSubmit}
            disabled={saving || !idUsuario || !idCliente}
          >
            {saving ? "Guardando…" : "Crear"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="col" style={{ gap: ".8rem" }}>
        <AutoSelect
          label="Usuario *"
          value={idUsuario}
          onChange={setIdUsuario}
          options={usuarios}
          loading={usersLoading}
          getText={(u) => `[${u._value}] ${u.username} — ${u.email}`}
          placeholder="Buscar por username o email"
        />
        <AutoSelect
          label="Cliente *"
          value={idCliente}
          onChange={setIdCliente}
          options={clientes}
          loading={clientsLoading}
          getText={(c) =>
            `[${c._value}] ${c.razon_social}${c.nombre_fantasia ? " — " + c.nombre_fantasia : ""}`
          }
          placeholder="Buscar por razón social / fantasía"
        />
      </form>
    </Modal>
  );
}

/* Edición = borrar el par viejo y crear el nuevo */
function ScopeEditModal({
  row,
  onClose,
  onSaved,
  token,
  onAuthError,
  toast,
  usuarios,
  clientes,
  usersLoading,
  clientsLoading,
}) {
  const [saving, setSaving] = useState(false);
  const [idUsuario, setIdUsuario] = useState(row?.id_usuario ?? "");
  const [idCliente, setIdCliente] = useState(row?.id_cliente ?? "");

  async function handleSave() {
    if (!idUsuario || !idCliente) return;
    setSaving(true);
    try {
      if (
        Number(idUsuario) !== Number(row.id_usuario) ||
        Number(idCliente) !== Number(row.id_cliente)
      ) {
        await apiDeleteUsuarioClienteScope(token, {
          id_usuario: row.id_usuario,
          id_cliente: row.id_cliente,
        });
        await apiCreateUsuarioClienteScope(token, {
          id_usuario: Number(idUsuario),
          id_cliente: Number(idCliente),
        });
      }
      toast({ type: "success", title: "Scope", message: "Actualizado" });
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
      title="Editar alcance usuario ↔ cliente"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn-ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn"
            onClick={handleSave}
            disabled={saving || !idUsuario || !idCliente}
          >
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </>
      }
    >
      <div style={{ marginBottom: 8, opacity: 0.9 }}>
        <div>
          <b>Par actual:</b> user #{row?.id_usuario} ↔ cliente #{row?.id_cliente}
        </div>
      </div>
      <div className="col" style={{ gap: ".8rem" }}>
        <AutoSelect
          label="Usuario *"
          value={idUsuario}
          onChange={setIdUsuario}
          options={usuarios}
          loading={usersLoading}
          getText={(u) => `[${u._value}] ${u.username} — ${u.email}`}
        />
        <AutoSelect
          label="Cliente *"
          value={idCliente}
          onChange={setIdCliente}
          options={clientes}
          loading={clientsLoading}
          getText={(c) =>
            `[${c._value}] ${c.razon_social}${c.nombre_fantasia ? " — " + c.nombre_fantasia : ""}`
          }
        />
      </div>
    </Modal>
  );
}

/* =========================
 * Vista principal
 * ======================= */
export default function DesktopUsuarioClientesScope({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [users, setUsers] = useState([]);
  const [clients, setClients] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [clientsLoading, setClientsLoading] = useState(false);

  const [openNew, setOpenNew] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // eliminación personalizada (ConfirmDialog)
  const [deleteRow, setDeleteRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadTable() {
    setLoading(true);
    setErr("");
    try {
      const data = await apiGetUsuarioClientesScope(token, { limit: 500, offset: 0 });
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al listar scopes");
    } finally {
      setLoading(false);
    }
  }

  async function loadSelectors() {
    setUsersLoading(true);
    setClientsLoading(true);
    try {
      const [u, c] = await Promise.all([apiGetUsuarios(token), apiGetClientes(token)]);
      setUsers(
        (Array.isArray(u) ? u : []).map((x) => ({
          _value: x.id_usuario,
          id_usuario: x.id_usuario,
          username: x.username,
          email: x.email,
        }))
      );
      setClients(
        (Array.isArray(c) ? c : []).map((x) => ({
          _value: x.id_cliente,
          id_cliente: x.id_cliente,
          razon_social: x.razon_social,
          nombre_fantasia: x.nombre_fantasia || "",
        }))
      );
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({
        type: "error",
        title: "Carga selectores",
        message: "No se pudieron cargar usuarios/clientes",
      });
    } finally {
      setUsersLoading(false);
      setClientsLoading(false);
    }
  }

  useEffect(() => {
    loadTable();
    loadSelectors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) =>
      [r.usuario_username, r.usuario_email, r.cliente, r.id_usuario, r.id_cliente]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(term))
    );
  }, [rows, q]);

  async function confirmDelete() {
    if (!deleteRow) return;
    setDeleting(true);
    try {
      await apiDeleteUsuarioClienteScope(token, {
        id_usuario: deleteRow.id_usuario,
        id_cliente: deleteRow.id_cliente,
      });
      toast({ type: "success", title: "Scope", message: "Vínculo eliminado" });
      setDeleteRow(null);
      await loadTable();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Error", message: String(e.message || e) });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageShell
      title="Scope: Usuario ↔ Clientes"
      actions={
        <div className="row" style={{ alignItems: "center" }}>
          <SearchBar value={q} onChange={setQ} placeholder="Buscar por usuario, email o cliente…" />
          <button className="btn" onClick={() => setOpenNew(true)}>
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
                <th>Email</th>
                <th>Cliente (ID)</th>
                <th>Razón social</th>
                <th style={{ width: 170 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ opacity: 0.6, textAlign: "center" }}>
                    {loading ? "Cargando…" : "(sin registros)"}
                  </td>
                </tr>
              )}
              {filtered.map((r, idx) => (
                <tr key={`${r.id_usuario}-${r.id_cliente}-${idx}`}>
                  <td>
                    #{r.id_usuario} — <code>{r.usuario_username}</code>
                  </td>
                  <td>{r.usuario_email}</td>
                  <td>#{r.id_cliente}</td>
                  <td>{r.cliente}</td>
                  <td>
                    <div className="row" style={{ gap: 6 }}>
                      <button
                        className="btn-ghost"
                        title="Editar vínculo (cambiar usuario/cliente)"
                        onClick={() => {
                          setEditRow(r);
                          setOpenEdit(true);
                        }}
                        style={{ padding: ".3rem .55rem", borderRadius: 10 }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <LuPencil size={16} /> Editar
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
                          <LuTrash2 size={16} /> Eliminar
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

      {/* Modal Crear */}
      {openNew && (
        <ScopeCreateModal
          onClose={() => setOpenNew(false)}
          onSaved={async () => {
            setOpenNew(false);
            await loadTable();
          }}
          token={token}
          onAuthError={onAuthError}
          toast={toast}
          usuarios={users}
          clientes={clients}
          usersLoading={usersLoading}
          clientsLoading={clientsLoading}
        />
      )}

      {/* Modal Editar */}
      {openEdit && editRow && (
        <ScopeEditModal
          row={editRow}
          onClose={() => {
            setOpenEdit(false);
            setEditRow(null);
          }}
          onSaved={async () => {
            setOpenEdit(false);
            setEditRow(null);
            await loadTable();
          }}
          token={token}
          onAuthError={onAuthError}
          toast={toast}
          usuarios={users}
          clientes={clients}
          usersLoading={usersLoading}
          clientsLoading={clientsLoading}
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
            ? `¿Querés eliminar el alcance usuario ↔ cliente?\nUsuario #${deleteRow.id_usuario} (${deleteRow.usuario_username})\nCliente #${deleteRow.id_cliente} (${deleteRow.cliente})`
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
