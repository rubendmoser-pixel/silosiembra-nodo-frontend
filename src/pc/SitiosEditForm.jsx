import { useEffect, useMemo, useState } from "react";

/**
 * Form de Sitios reutilizable para Crear / Editar.
 * Props:
 *  - initial: objeto sitio o null/undefined para "nuevo"
 *  - saving: bool (deshabilita acciones mientras guarda)
 *  - onSubmit(formData)
 *  - onCancel()
 */
export default function SitiosEditForm({ initial, saving, onSubmit, onCancel }) {
  // si initial viene undefined/null => modo crear
  const isEdit = !!(initial && initial.id_sitio);

  const [idCliente, setIdCliente] = useState(initial?.id_cliente ?? "");
  const [qrCode, setQrCode] = useState(initial?.qr_code ?? "");
  const [nombre, setNombre] = useState(initial?.nombre_sitio ?? "");
  const [descripcion, setDescripcion] = useState(initial?.descripcion ?? "");
  const [direccion, setDireccion] = useState(initial?.direccion ?? "");
  const [latitud, setLatitud] = useState(
    initial?.latitud !== undefined && initial?.latitud !== null ? String(initial.latitud) : ""
  );
  const [longitud, setLongitud] = useState(
    initial?.longitud !== undefined && initial?.longitud !== null ? String(initial.longitud) : ""
  );
  const [estado, setEstado] = useState(initial?.estado ?? "activo");
  const [err, setErr] = useState("");

  useEffect(() => {
    setErr("");
  }, [idCliente, nombre, qrCode, latitud, longitud, estado, descripcion, direccion]);

  const title = useMemo(() => (isEdit ? "Editar sitio" : "Nuevo sitio"), [isEdit]);

  function handleSubmit(e) {
    e.preventDefault();
    setErr("");

    // Validaciones mínimas
    if (!idCliente || Number.isNaN(Number(idCliente))) {
      setErr("El cliente es obligatorio (número válido).");
      return;
    }
    if (!nombre?.trim()) {
      setErr("El nombre del sitio es obligatorio.");
      return;
    }

    // parse lat/lon si vienen
    const lat = latitud?.trim() === "" ? null : Number(latitud);
    const lon = longitud?.trim() === "" ? null : Number(longitud);
    if (lat !== null && Number.isNaN(lat)) {
      setErr("Latitud inválida.");
      return;
    }
    if (lon !== null && Number.isNaN(lon)) {
      setErr("Longitud inválida.");
      return;
    }

    // El backend genera QR si no se envía (random_qr16 + trigger de registry)
    const payload = {
      id_cliente: Number(idCliente),
      // Si el usuario no escribe QR, lo omitimos para que lo genere el backend
      ...(qrCode?.trim() ? { qr_code: qrCode.trim() } : {}),
      nombre_sitio: nombre.trim(),
      descripcion: descripcion?.trim() || null,
      direccion: direccion?.trim() || null,
      latitud: lat,
      longitud: lon,
      estado: estado || "activo",
    };

    onSubmit?.(payload);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Field label="ID Cliente *">
          <input
            className="input"
            type="number"
            value={idCliente}
            onChange={(e) => setIdCliente(e.target.value)}
            required
          />
        </Field>

        <Field label="QR (opcional, lo genera el sistema si se deja vacío)">
          <input
            className="input"
            value={qrCode}
            onChange={(e) => setQrCode(e.target.value.toUpperCase().slice(0, 16))}
            maxLength={16}
            placeholder="Auto"
          />
        </Field>
      </div>

      <Field label="Nombre del sitio *">
        <input
          className="input"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
      </Field>

      <Field label="Descripción">
        <input
          className="input"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />
      </Field>

      <Field label="Dirección">
        <input className="input" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
      </Field>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
        <Field label="Latitud">
          <input
            className="input"
            inputMode="decimal"
            value={latitud}
            onChange={(e) => setLatitud(e.target.value)}
            placeholder="-31.4200000"
          />
        </Field>
        <Field label="Longitud">
          <input
            className="input"
            inputMode="decimal"
            value={longitud}
            onChange={(e) => setLongitud(e.target.value)}
            placeholder="-64.1833333"
          />
        </Field>
        <Field label="Estado">
          <select className="select" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="activo">activo</option>
            <option value="inactivo">inactivo</option>
          </select>
        </Field>
      </div>

      {err && <div className="err">{err}</div>}

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button type="button" onClick={onCancel} disabled={saving}>
          Cancelar
        </button>
        <button type="submit" disabled={saving} style={{ minWidth: 120 }}>
          {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear sitio"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {label && <label style={{ marginBottom: 4 }}>{label}</label>}
      {children}
    </div>
  );
}
