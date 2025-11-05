// src/pc/DesktopSitios.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import { apiGetSitios, apiCrearSitio, apiGetSitio, apiPatchSitio, apiGetClientes } from "../api";
import PageShell from "../ui/PageShell";
import SearchBar from "../ui/SearchBar";
import SectionCard from "../ui/SectionCard";
import Modal from "../ui/Modal.jsx";
import { useToast } from "../ui/toast.jsx";
import { LuPencil, LuPlus, LuSearch } from "react-icons/lu";

/* =========================================================================
 * Helpers UI reutilizables (labels/inputs)
 * ========================================================================= */
function Label({ children }) {
  return <label style={{ fontSize: "0.75rem", opacity: 0.75, marginBottom: 2 }}>{children}</label>;
}

/* Wrapper visual para inputs “falsos” (autocomplete) */
const inputWrapStyle = {
  background: "rgba(15,23,42,0.25)",
  border: "1px solid rgba(148,163,184,0.35)",
  borderRadius: 10,
  padding: "0.45rem 0.6rem",
  color: "white",
  fontSize: "0.9rem",
  outline: "none",
};

/* Campo (label + input) rápido */
function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/* =========================================================================
 * Autocomplete de Clientes (selecciona id_cliente)
 * - Filtra por razón social, fantasía, CUIT o ID
 * - Devuelve el número de id_cliente en onChange
 * ========================================================================= */
function ClientSelect({ label = "Cliente *", value, onChange, options, loading }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrapRef = useRef(null);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const base = Array.isArray(options) ? options : [];
    if (!term) return base;
    return base.filter((c) =>
      [c.razon_social, c.nombre_fantasia, c.cuit_nif, String(c.id_cliente)]
        .filter(Boolean)
        .some((s) => String(s).toLowerCase().includes(term))
    );
  }, [options, q]);

  const selected = useMemo(() => {
    if (!value) return null;
    return (options || []).find((c) => c.id_cliente === Number(value)) || null;
  }, [options, value]);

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
        style={{
          ...inputWrapStyle,
          display: "flex",
          alignItems: "center",
          gap: 8,
          cursor: "text",
        }}
        onClick={() => setOpen(true)}
      >
        <LuSearch style={{ opacity: 0.7, flex: "0 0 auto" }} />
        <input
          value={
            open
              ? q
              : selected
                ? `[${selected.id_cliente}] ${selected.razon_social}${
                    selected.nombre_fantasia ? " — " + selected.nombre_fantasia : ""
                  }`
                : ""
          }
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setOpen(true)}
          placeholder={loading ? "Cargando clientes..." : "Buscar por razón, fantasía, CUIT o ID"}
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
          {!loading && list.length === 0 && (
            <div style={{ padding: "0.55rem 0.7rem", opacity: 0.6 }}>Sin resultados</div>
          )}
          {!loading &&
            list.map((c) => (
              <button
                key={c.id_cliente}
                onClick={() => {
                  onChange(Number(c.id_cliente));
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
                <div style={{ fontSize: "0.85rem" }}>
                  <strong>[{c.id_cliente}]</strong> {c.razon_social}
                  {c.nombre_fantasia ? ` — ${c.nombre_fantasia}` : ""}
                </div>
                <div style={{ fontSize: "0.72rem", opacity: 0.7 }}>
                  CUIT/NIF: {c.cuit_nif || "—"} | QR: {c.qr_code}
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
 * Formulario Crear/Editar Sitio (misma estética que Clientes/Servidores)
 * ========================================================================= */
function SitioForm({
  mode, // 'create' | 'edit'
  initial,
  onSubmit,
  onCancel,
  saving,
  clientes, // lista completa para el autocomplete
  clientesBusy, // boolean de carga
}) {
  const [idCliente, setIdCliente] = useState(initial?.id_cliente ?? "");
  const [nombre, setNombre] = useState(initial?.nombre_sitio ?? "");
  const [descripcion, setDescripcion] = useState(initial?.descripcion ?? "");
  const [direccion, setDireccion] = useState(initial?.direccion ?? "");
  const [lat, setLat] = useState(
    initial?.latitud === null || initial?.latitud === undefined ? "" : String(initial.latitud)
  );
  const [lon, setLon] = useState(
    initial?.longitud === null || initial?.longitud === undefined ? "" : String(initial.longitud)
  );
  const [estado, setEstado] = useState(initial?.estado ?? "activo");
  const qrCode = initial?.qr_code ?? ""; // sólo lectura en edición

  function handleSubmit(e) {
    e.preventDefault();

    if (mode === "create" && !idCliente) {
      alert("Seleccioná un cliente de la lista.");
      return;
    }
    if (!nombre) {
      alert("El nombre del sitio es obligatorio.");
      return;
    }

    const payload = {
      id_cliente: idCliente ? Number(idCliente) : undefined,
      nombre_sitio: nombre || undefined,
      descripcion: descripcion || null,
      direccion: direccion || null,
      latitud: lat === "" ? null : Number(lat),
      longitud: lon === "" ? null : Number(lon),
      estado: estado || "activo",
    };

    if (mode === "edit") {
      const cleaned = Object.fromEntries(
        Object.entries(payload).filter(([, v]) => v !== undefined)
      );
      onSubmit(cleaned);
    } else {
      onSubmit({
        id_cliente: Number(idCliente),
        nombre_sitio: nombre,
        descripcion: descripcion || null,
        direccion: direccion || null,
        latitud: lat === "" ? null : Number(lat),
        longitud: lon === "" ? null : Number(lon),
        estado,
      });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: ".8rem", gridTemplateColumns: "1fr 1fr" }}
    >
      <div style={{ gridColumn: "1 / 3" }}>
        <ClientSelect
          label="Cliente *"
          value={idCliente}
          onChange={setIdCliente}
          options={clientes}
          loading={clientesBusy}
        />
      </div>

      <Field label="Nombre del sitio *">
        <input
          className="input"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
      </Field>

      <Field label="Estado">
        <select className="input" value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="activo">activo</option>
          <option value="inactivo">inactivo</option>
        </select>
      </Field>

      <div style={{ gridColumn: "1 / 3" }}>
        <Field label="Descripción">
          <input
            className="input"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        </Field>
      </div>

      <div style={{ gridColumn: "1 / 3" }}>
        <Field label="Dirección">
          <input
            className="input"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
        </Field>
      </div>

      <Field label="Latitud">
        <input
          className="input"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          placeholder="-31.4200000"
          inputMode="decimal"
        />
      </Field>

      <Field label="Longitud">
        <input
          className="input"
          value={lon}
          onChange={(e) => setLon(e.target.value)}
          placeholder="-64.1800000"
          inputMode="decimal"
        />
      </Field>

      {mode === "edit" && (
        <div style={{ gridColumn: "1 / 3" }}>
          <Field label="QR (solo lectura)">
            <input
              className="input"
              style={{ borderStyle: "dashed", background: "rgba(15,23,42,0.20)" }}
              value={qrCode}
              readOnly
            />
          </Field>
        </div>
      )}

      <div
        style={{
          gridColumn: "1 / 3",
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
          marginTop: 6,
        }}
      >
        <button type="button" onClick={onCancel} className="btn-ghost" disabled={saving}>
          Cancelar
        </button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Guardando…" : mode === "edit" ? "Guardar cambios" : "Crear"}
        </button>
      </div>
    </form>
  );
}

/* =========================================================================
 * Vista principal Sitios
 * ========================================================================= */
export default function DesktopSitios({ token, onAuthError }) {
  const { toast, ToastHost } = useToast();

  // datos
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // clientes para el selector
  const [clientes, setClientes] = useState([]);
  const [loadingClientes, setLoadingClientes] = useState(false);

  // UI
  const [search, setSearch] = useState("");

  // modal crear
  const [openCreate, setOpenCreate] = useState(false);
  const [savingCreate, setSavingCreate] = useState(false);

  // modal editar
  const [openEdit, setOpenEdit] = useState(false);
  const [editData, setEditData] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const data = await apiGetSitios(token, { limit: 500, offset: 0 });
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      setErr(e.message || "Error al listar sitios");
    } finally {
      setLoading(false);
    }
  }

  async function loadClientes() {
    setLoadingClientes(true);
    try {
      const data = await apiGetClientes(token);
      setClientes(
        (Array.isArray(data) ? data : [])
          .map((c) => ({
            id_cliente: c.id_cliente,
            razon_social: c.razon_social,
            nombre_fantasia: c.nombre_fantasia,
            cuit_nif: c.cuit_nif,
            qr_code: c.qr_code,
          }))
          .sort((a, b) => (a.razon_social || "").localeCompare(b.razon_social || ""))
      );
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Clientes", message: "No se pudieron cargar los clientes" });
    } finally {
      setLoadingClientes(false);
    }
  }

  useEffect(() => {
    load();
    loadClientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [
        r.nombre_sitio,
        r.descripcion,
        r.qr_code,
        r.direccion,
        r.estado,
        String(r.id_sitio),
        String(r.id_cliente),
        r.latitud,
        r.longitud,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [rows, search]);

  async function openEditModal(id) {
    try {
      const data = await apiGetSitio(token, id);
      setEditData(data);
      setOpenEdit(true);
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Error", message: e.message || "No se pudo cargar el sitio" });
    }
  }

  async function handleCreate(payload) {
    setSavingCreate(true);
    try {
      await apiCrearSitio(token, payload);
      setOpenCreate(false);
      await load();
      toast({
        type: "success",
        title: "Sitio creado",
        message: "Se generó el QR automáticamente.",
      });
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "No se pudo crear", message: String(e.message || e) });
    } finally {
      setSavingCreate(false);
    }
  }

  async function handleEdit(payload) {
    if (!editData) return;
    setSavingEdit(true);
    try {
      await apiPatchSitio(token, editData.id_sitio, payload);
      setOpenEdit(false);
      await load();
      toast({ type: "success", title: "Cambios guardados" });
    } catch (e) {
      if (e.code === "AUTH_401") return onAuthError?.();
      toast({ type: "error", title: "Error al guardar", message: String(e.message || e) });
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <PageShell
      title="Sitios"
      actions={
        <div style={{ display: "flex", gap: 8 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, QR, dirección, estado…"
          />
          <button onClick={() => setOpenCreate(true)} className="btn">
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
                <th>Cliente</th>
                <th>QR</th>
                <th>Nombre</th>
                <th>Dirección</th>
                <th>Lat</th>
                <th>Lon</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id_sitio}>
                  <td>#{r.id_sitio}</td>
                  <td>{r.id_cliente}</td>
                  <td>
                    <code>{r.qr_code}</code>
                  </td>
                  <td style={{ fontWeight: 600 }}>{r.nombre_sitio}</td>
                  <td>{r.direccion || ""}</td>
                  <td>{r.latitud ?? ""}</td>
                  <td>{r.longitud ?? ""}</td>
                  <td>
                    <span className={"chip " + (r.estado === "activo" ? "ok" : "err")}>
                      {r.estado}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-ghost"
                      onClick={() => openEditModal(r.id_sitio)}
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
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ opacity: 0.6, textAlign: "center" }}>
                    (sin resultados)
                  </td>
                </tr>
              )}
              {loading && (
                <tr>
                  <td colSpan={9} style={{ opacity: 0.7, textAlign: "center" }}>
                    Cargando…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal Crear */}
      {openCreate && (
        <Modal title="Nuevo sitio" onClose={() => !savingCreate && setOpenCreate(false)}>
          <SitioForm
            mode="create"
            saving={savingCreate}
            onCancel={() => setOpenCreate(false)}
            onSubmit={handleCreate}
            clientes={clientes}
            clientesBusy={loadingClientes}
          />
        </Modal>
      )}

      {/* Modal Editar */}
      {openEdit && (
        <Modal title="Editar sitio" onClose={() => !savingEdit && setOpenEdit(false)}>
          <SitioForm
            mode="edit"
            initial={editData}
            saving={savingEdit}
            onCancel={() => setOpenEdit(false)}
            onSubmit={handleEdit}
            clientes={clientes}
            clientesBusy={loadingClientes}
          />
        </Modal>
      )}
    </PageShell>
  );
}
