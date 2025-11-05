// src/pc/DesktopClientes.jsx
import { useEffect, useMemo, useState } from "react";
import { apiGetClientes, apiCreateCliente, apiUpdateCliente } from "../api";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import { useToast } from "../ui/toast.jsx";
import { LuPencil, LuPlus } from "react-icons/lu";

/*
 * Vista de Clientes (PC)
 * - Listado con búsqueda
 * - Alta en modal (QR lo genera el backend)
 * - Edición en modal (todos los campos, incluido email_contacto y estado)
 * - Toasters para feedback
 * - Estilos unificados con tokens (btn, input, table, chip, etc.)
 */

export default function DesktopClientes({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  // datos
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // UI
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editRow, setEditRow] = useState(null); // cliente seleccionado

  async function loadClientes() {
    setErr("");
    setLoading(true);
    try {
      const data = await apiGetClientes(token);
      setClientes(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      const msg = e.message || "Error al cargar clientes";
      setErr(msg);
      toast({ type: "error", title: "Error", message: msg });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (!search) return clientes;
    const s = search.toLowerCase();
    return clientes.filter((c) =>
      [c.razon_social, c.nombre_fantasia, c.cuit_nif, c.qr_code, c.ciudad, c.email_contacto]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(s))
    );
  }, [search, clientes]);

  return (
    <PageShell
      title="Clientes"
      actions={
        <div className="row" style={{ alignItems: "center" }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por razón social, CUIT, ciudad o QR…"
          />
          <button
            type="button"
            className="btn"
            onClick={() => setShowCreate(true)}
            title="Nuevo cliente"
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <LuPlus size={18} />
              Nuevo
            </span>
          </button>
        </div>
      }
    >
      {/* Host de toasts */}
      <ToastHost />

      {/* Mensaje de error global (si lo hubiera) */}
      {err && (
        <div
          role="alert"
          style={{
            margin: "0.25rem 0 0.75rem",
            padding: "0.6rem 0.8rem",
            borderRadius: 10,
            background: "rgba(239,68,68,0.12)",
            border: "1px solid rgba(239,68,68,0.45)",
            color: "var(--text-1)",
            fontSize: ".85rem",
          }}
        >
          {err}
        </div>
      )}

      <SectionCard
        title="Listado"
        extra={<span style={{ opacity: 0.7 }}>{filtered.length} registro(s)</span>}
      >
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">QR</th>
                <th scope="col">Razón social</th>
                <th scope="col">Nombre fantasía</th>
                <th scope="col">CUIT</th>
                <th scope="col">Ciudad</th>
                <th scope="col">Email</th>
                <th scope="col">Estado</th>
                <th scope="col" style={{ width: 170, textAlign: "left" }}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ opacity: 0.7, padding: "0.7rem" }}>
                    Cargando…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ opacity: 0.7, padding: "0.7rem" }}>
                    (sin resultados)
                  </td>
                </tr>
              ) : (
                filtered.map((c, idx) => (
                  <tr key={c.id_cliente ?? c.qr_code ?? idx}>
                    <td>#{c.id_cliente ?? "-"}</td>
                    <td title="QR asignado por el sistema">
                      <code>{c.qr_code}</code>
                    </td>
                    <td>{c.razon_social}</td>
                    <td>{c.nombre_fantasia ?? ""}</td>
                    <td>{c.cuit_nif ?? ""}</td>
                    <td>{c.ciudad ?? ""}</td>
                    <td>{c.email_contacto ?? ""}</td>
                    <td>
                      <span className={`chip ${c.estado === "activo" ? "ok" : "warn"}`}>
                        {c.estado ?? "activo"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          setEditRow(c);
                          setShowEdit(true);
                        }}
                        title="Editar"
                        style={{ padding: ".3rem .55rem", borderRadius: 10 }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <LuPencil size={16} /> Editar
                        </span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal de alta */}
      {showCreate && (
        <ClienteCreateModal
          token={token}
          onAuthError={onAuthError}
          onClose={() => setShowCreate(false)}
          onSaved={() => {
            setShowCreate(false);
            loadClientes();
          }}
          toast={toast}
        />
      )}

      {/* Modal de edición */}
      {showEdit && editRow && (
        <ClienteEditModal
          token={token}
          row={editRow}
          onAuthError={onAuthError}
          onClose={() => {
            setShowEdit(false);
            setEditRow(null);
          }}
          onSaved={() => {
            setShowEdit(false);
            setEditRow(null);
            loadClientes();
          }}
          toast={toast}
        />
      )}
    </PageShell>
  );
}

/* ---------------------------
 * Componentes auxiliares
 * --------------------------- */

function ClienteCreateModal({ token, onAuthError, onClose, onSaved, toast }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Campos (sin QR: lo genera el backend)
  const [razon_social, setRazon] = useState("");
  const [nombre_fantasia, setFantasia] = useState("");
  const [tipo_persona, setTipoPersona] = useState("juridica");
  const [cuit_nif, setCuit] = useState("");
  const [pais, setPais] = useState("");
  const [provincia, setProvincia] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [direccion, setDireccion] = useState("");
  const [codigo_postal, setCp] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email_contacto, setEmail] = useState("");
  const [estado, setEstado] = useState("activo");

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      // NO mandamos qr_code: backend lo genera
      razon_social: razon_social.trim(),
      nombre_fantasia: nombre_fantasia || null,
      tipo_persona,
      cuit_nif: cuit_nif || null,
      pais: pais || null,
      provincia: provincia || null,
      ciudad: ciudad || null,
      direccion: direccion || null,
      codigo_postal: codigo_postal || null,
      telefono: telefono || null,
      email_contacto: email_contacto || null,
      estado: estado || "activo",
    };

    try {
      await apiCreateCliente(token, payload);
      toast({
        type: "success",
        title: "Cliente creado",
        message: "Se generó el QR automáticamente.",
      });
      onSaved?.();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      const msg = String(e.message || "Error al crear cliente");
      setError(msg);
      if (/cuit/i.test(msg) && /duplic/i.test(msg)) {
        toast({ type: "error", title: "CUIT duplicado", message: msg });
      } else {
        toast({ type: "error", title: "Error", message: msg });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Nuevo cliente"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className="btn-ghost">
            Cancelar
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={saving || !razon_social.trim()}
            className="btn"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} style={formGrid}>
        <Field label="Razón social *">
          <input
            className="input"
            value={razon_social}
            onChange={(e) => setRazon(e.target.value)}
            required
            autoFocus
          />
        </Field>
        <Field label="Nombre fantasía">
          <input
            className="input"
            value={nombre_fantasia}
            onChange={(e) => setFantasia(e.target.value)}
          />
        </Field>
        <Field label="Tipo persona">
          <select
            className="input"
            value={tipo_persona}
            onChange={(e) => setTipoPersona(e.target.value)}
          >
            <option value="juridica">juridica</option>
            <option value="fisica">fisica</option>
            <option value="org_publica">org_publica</option>
            <option value="otro">otro</option>
          </select>
        </Field>
        <Field label="CUIT / NIF">
          <input className="input" value={cuit_nif} onChange={(e) => setCuit(e.target.value)} />
        </Field>
        <Field label="País">
          <input className="input" value={pais} onChange={(e) => setPais(e.target.value)} />
        </Field>
        <Field label="Provincia">
          <input
            className="input"
            value={provincia}
            onChange={(e) => setProvincia(e.target.value)}
          />
        </Field>
        <Field label="Ciudad">
          <input className="input" value={ciudad} onChange={(e) => setCiudad(e.target.value)} />
        </Field>
        <Field label="Dirección">
          <input
            className="input"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
        </Field>
        <Field label="Código postal">
          <input className="input" value={codigo_postal} onChange={(e) => setCp(e.target.value)} />
        </Field>
        <Field label="Teléfono">
          <input className="input" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </Field>
        <Field label="Email contacto">
          <input
            className="input"
            type="email"
            value={email_contacto}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Estado">
          <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="activo">activo</option>
            <option value="inactivo">inactivo</option>
          </select>
        </Field>
      </form>

      {error && <p style={{ color: "#f43f5e", marginTop: 8 }}>{error}</p>}
    </Modal>
  );
}

function ClienteEditModal({ token, row, onAuthError, onClose, onSaved, toast }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Inicializamos con los datos del cliente
  const [razon_social, setRazon] = useState(row?.razon_social ?? "");
  const [nombre_fantasia, setFantasia] = useState(row?.nombre_fantasia ?? "");
  const [tipo_persona, setTipoPersona] = useState(row?.tipo_persona ?? "juridica");
  const [cuit_nif, setCuit] = useState(row?.cuit_nif ?? "");
  const [pais, setPais] = useState(row?.pais ?? "");
  const [provincia, setProvincia] = useState(row?.provincia ?? "");
  const [ciudad, setCiudad] = useState(row?.ciudad ?? "");
  const [direccion, setDireccion] = useState(row?.direccion ?? "");
  const [codigo_postal, setCp] = useState(row?.codigo_postal ?? "");
  const [telefono, setTelefono] = useState(row?.telefono ?? "");
  const [email_contacto, setEmail] = useState(row?.email_contacto ?? "");
  const [estado, setEstado] = useState(row?.estado ?? "activo");

  async function handleSave() {
    setSaving(true);
    setError("");

    const payload = {
      razon_social: razon_social.trim(),
      nombre_fantasia: nombre_fantasia || null,
      tipo_persona,
      cuit_nif: cuit_nif || null,
      pais: pais || null,
      provincia: provincia || null,
      ciudad: ciudad || null,
      direccion: direccion || null,
      codigo_postal: codigo_postal || null,
      telefono: telefono || null,
      email_contacto: email_contacto || null,
      estado: estado || "activo",
    };

    try {
      await apiUpdateCliente(token, row.id_cliente, payload);
      toast({
        type: "success",
        title: "Cliente actualizado",
        message: "Los cambios fueron guardados.",
      });
      onSaved?.();
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      const msg = String(e.message || "Error al guardar cambios");
      setError(msg);
      if (/cuit/i.test(msg) && /duplic/i.test(msg)) {
        toast({ type: "error", title: "CUIT duplicado", message: msg });
      } else {
        toast({ type: "error", title: "Error", message: msg });
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="Editar cliente"
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className="btn-ghost">
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !razon_social.trim()}
            className="btn"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </>
      }
    >
      <div style={{ marginBottom: 8, opacity: 0.9 }}>
        <div>
          <b>ID:</b> {row?.id_cliente ?? "-"}
        </div>
        <div>
          <b>QR:</b> {row?.qr_code ?? "-"}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        style={formGrid}
      >
        <Field label="Razón social *">
          <input
            className="input"
            value={razon_social}
            onChange={(e) => setRazon(e.target.value)}
            required
          />
        </Field>
        <Field label="Nombre fantasía">
          <input
            className="input"
            value={nombre_fantasia}
            onChange={(e) => setFantasia(e.target.value)}
          />
        </Field>
        <Field label="Tipo persona">
          <select
            className="input"
            value={tipo_persona}
            onChange={(e) => setTipoPersona(e.target.value)}
          >
            <option value="juridica">juridica</option>
            <option value="fisica">fisica</option>
            <option value="org_publica">org_publica</option>
            <option value="otro">otro</option>
          </select>
        </Field>
        <Field label="CUIT / NIF">
          <input className="input" value={cuit_nif} onChange={(e) => setCuit(e.target.value)} />
        </Field>
        <Field label="País">
          <input className="input" value={pais} onChange={(e) => setPais(e.target.value)} />
        </Field>
        <Field label="Provincia">
          <input
            className="input"
            value={provincia}
            onChange={(e) => setProvincia(e.target.value)}
          />
        </Field>
        <Field label="Ciudad">
          <input className="input" value={ciudad} onChange={(e) => setCiudad(e.target.value)} />
        </Field>
        <Field label="Dirección">
          <input
            className="input"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
        </Field>
        <Field label="Código postal">
          <input className="input" value={codigo_postal} onChange={(e) => setCp(e.target.value)} />
        </Field>
        <Field label="Teléfono">
          <input className="input" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </Field>
        <Field label="Email contacto">
          <input
            className="input"
            type="email"
            value={email_contacto}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Estado">
          <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="activo">activo</option>
            <option value="inactivo">inactivo</option>
          </select>
        </Field>
      </form>

      {error && <p style={{ color: "#f43f5e", marginTop: 8 }}>{error}</p>}
    </Modal>
  );
}

/* ---------- Estilos y helpers ---------- */

function Field({ label, children }) {
  return (
    <label className="col">
      <span style={{ opacity: 0.8 }}>{label}</span>
      {children}
    </label>
  );
}

const formGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(240px, 1fr))",
  gap: "0.8rem",
};
