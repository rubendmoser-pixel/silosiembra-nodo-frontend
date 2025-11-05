// src/pc/DesktopUsuarios.jsx
import { useEffect, useMemo, useState } from "react";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import { useToast } from "../ui/toast.jsx";
import { LuPlus, LuPencil } from "react-icons/lu";

import { apiGetUsuarios, apiCreateUsuario, apiUpdateUsuario } from "../api";

/* =========================================
 * Helpers UI (mismo estilo que el resto)
 * ========================================= */
function Field({ label, children }) {
  return (
    <label className="col" style={{ gap: 6 }}>
      <span style={{ opacity: 0.8, fontSize: ".8rem" }}>{label}</span>
      {children}
    </label>
  );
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

/* =========================================
 * Modal: Crear usuario
 * ========================================= */
function UsuarioCreateModal({ onClose, onSaved, token, onAuthError, toast }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    if (!email.trim() || !username.trim() || !password.trim()) {
      setError("Email, usuario y password son obligatorios.");
      setSaving(false);
      return;
    }

    try {
      await apiCreateUsuario(token, {
        email: email.trim(),
        username: username.trim(),
        password: password,
        nombre_completo: nombre || null,
      });
      toast({ type: "success", title: "Usuario", message: "Creado correctamente" });
      onSaved?.();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "No se pudo crear", message: String(e.message || e) });
      setError(String(e.message || e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Nuevo usuario"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-ghost" disabled={saving}>
            Cancelar
          </button>
          <button type="submit" onClick={handleSubmit} className="btn" disabled={saving}>
            {saving ? "Guardando…" : "Crear"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="col" style={{ gap: ".8rem" }}>
        <Field label="Email *">
          <input
            className="input"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </Field>
        <Field label="Username *">
          <input
            className="input"
            style={inputStyle}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </Field>
        <Field label="Password *">
          <input
            className="input"
            style={inputStyle}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />
        </Field>
        <Field label="Nombre completo">
          <input
            className="input"
            style={inputStyle}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </Field>
      </form>

      {error && <p style={{ color: "#f43f5e", marginTop: 8 }}>{error}</p>}
    </Modal>
  );
}

/* =========================================
 * Modal: Editar usuario
 *  - password es opcional (si se completa, se cambia)
 * ========================================= */
function UsuarioEditModal({ row, onClose, onSaved, token, onAuthError, toast }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState(row?.email || "");
  const [username, setUsername] = useState(row?.username || "");
  const [nombre, setNombre] = useState(row?.nombre_completo || "");
  const [estado, setEstado] = useState(row?.estado || "activo");
  const [password, setPassword] = useState(""); // opcional

  async function handleSave() {
    setSaving(true);
    setError("");

    const payload = {
      email: email?.trim() || undefined,
      username: username?.trim() || undefined,
      nombre_completo: nombre || null,
      estado: estado || "activo",
      // Sólo enviar password si el usuario escribió algo
      ...(password ? { password } : {}),
    };

    try {
      await apiUpdateUsuario(token, row.id_usuario, payload);
      toast({ type: "success", title: "Usuario", message: "Actualizado" });
      onSaved?.();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "No se pudo actualizar", message: String(e.message || e) });
      setError(String(e.message || e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Editar usuario"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="btn-ghost" disabled={saving}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn"
            disabled={saving || !email.trim() || !username.trim()}
          >
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </>
      }
    >
      <div style={{ marginBottom: 8, opacity: 0.9 }}>
        <div>
          <b>ID:</b> {row?.id_usuario}
        </div>
        <div>
          <b>Creado:</b> {row?.creado_en || "—"}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        className="col"
        style={{ gap: ".8rem" }}
      >
        <Field label="Email *">
          <input
            className="input"
            style={inputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </Field>
        <Field label="Username *">
          <input
            className="input"
            style={inputStyle}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </Field>
        <Field label="Nombre completo">
          <input
            className="input"
            style={inputStyle}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </Field>
        <Field label="Estado">
          <select
            className="input"
            style={inputStyle}
            value={estado}
            onChange={(e) => setEstado(e.target.value)}
          >
            <option value="activo">activo</option>
            <option value="inactivo">inactivo</option>
            <option value="bloqueado">bloqueado</option>
          </select>
        </Field>
        <Field label="Nuevo password (opcional)">
          <input
            className="input"
            style={inputStyle}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Dejar vacío para no cambiar"
          />
        </Field>
      </form>

      {error && <p style={{ color: "#f43f5e", marginTop: 8 }}>{error}</p>}
    </Modal>
  );
}

/* =========================================
 * Vista principal
 * ========================================= */
export default function DesktopUsuarios({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const [search, setSearch] = useState("");

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editRow, setEditRow] = useState(null);

  async function load() {
    setErr("");
    setLoading(true);
    try {
      const data = await apiGetUsuarios(token);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      const msg = e.message || "Error al cargar usuarios";
      setErr(msg);
      toast({ type: "error", title: "Error", message: msg });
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
    return rows.filter((u) =>
      [u.email, u.username, u.nombre_completo, u.estado, String(u.id_usuario)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rows, search]);

  return (
    <PageShell
      title="Usuarios"
      actions={
        <div className="row" style={{ alignItems: "center" }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por email, usuario, nombre…"
          />
          <button type="button" className="btn" onClick={() => setOpenCreate(true)}>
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
            fontSize: "0.84rem",
          }}
        >
          {err}
        </div>
      )}

      <SectionCard
        title="Listado"
        extra={
          <span style={{ opacity: 0.7 }}>
            {loading ? "Cargando…" : `${filtered.length} registro(s)`}
          </span>
        }
      >
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Usuario</th>
                <th>Nombre</th>
                <th>Estado</th>
                <th>Creado</th>
                <th style={{ width: 110 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={7} style={{ opacity: 0.7, textAlign: "center" }}>
                    Cargando…
                  </td>
                </tr>
              )}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ opacity: 0.6, textAlign: "center" }}>
                    (sin resultados)
                  </td>
                </tr>
              )}

              {!loading &&
                filtered.map((u) => (
                  <tr key={u.id_usuario}>
                    <td>#{u.id_usuario}</td>
                    <td>{u.email}</td>
                    <td>
                      <code>{u.username}</code>
                    </td>
                    <td>{u.nombre_completo || ""}</td>
                    <td>
                      <span
                        className={
                          "chip " +
                          (u.estado === "activo" ? "ok" : u.estado === "inactivo" ? "warn" : "err")
                        }
                      >
                        {u.estado}
                      </span>
                    </td>
                    <td>{u.creado_en || ""}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          setEditRow(u);
                          setOpenEdit(true);
                        }}
                        title="Editar"
                        style={{ padding: ".3rem .55rem", borderRadius: 10 }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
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

      {/* Modal crear */}
      {openCreate && (
        <UsuarioCreateModal
          token={token}
          onAuthError={() => onAuthError?.()}
          onClose={() => setOpenCreate(false)}
          onSaved={() => {
            setOpenCreate(false);
            load();
          }}
          toast={toast}
        />
      )}

      {/* Modal editar */}
      {openEdit && editRow && (
        <UsuarioEditModal
          row={editRow}
          token={token}
          onAuthError={() => onAuthError?.()}
          onClose={() => {
            setOpenEdit(false);
            setEditRow(null);
          }}
          onSaved={() => {
            setOpenEdit(false);
            setEditRow(null);
            load();
          }}
          toast={toast}
        />
      )}
    </PageShell>
  );
}
