// ======================================================
// API client unificado (sin duplicados)
// ======================================================

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:4100";

/* Helper: parseo seguro de JSON */
function tryParseJson(txt) {
  try {
    return JSON.parse(txt);
  } catch {
    return null;
  }
}

/* Util común: fetch con auth + manejo de errores */
async function authJson(url, token, opts = {}) {
  const res = await fetch(url, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401) {
    const err = new Error("No se pudieron validar las credenciales");
    err.code = "AUTH_401";
    throw err;
  }

  if (!res.ok) {
    const raw = await res.text();
    const json = tryParseJson(raw);
    if (json && json.detail) {
      throw new Error(String(json.detail));
    }
    throw new Error(raw || `Error HTTP ${res.status}`);
  }

  try {
    return await res.json();
  } catch {
    // Respuesta sin cuerpo JSON (204/empty) → devolvemos null
    return null;
  }
}

/* =========================
 * 1) AUTH
 * ======================= */
export async function apiLogin(username, password) {
  const res = await fetch(`${API_BASE}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(txt || "Login failed");
  }
  return res.json(); // { access_token, token_type }
}

/* =========================
 * 2) SALUD
 * ======================= */
export async function apiSalud(token) {
  return authJson(`${API_BASE}/api/salud`, token);
}

/* =========================
 * 3) CLIENTES
 * ======================= */
export async function apiGetClientes(token) {
  const data = await authJson(`${API_BASE}/api/clientes/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateCliente(token, payload) {
  return authJson(`${API_BASE}/api/clientes/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateCliente(token, id_cliente, data) {
  return authJson(`${API_BASE}/api/clientes/${id_cliente}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data || {}),
  });
}

/* =========================
 * 4) DEPÓSITOS
 * ======================= */
export async function apiGetDepositosAll(token) {
  const data = await authJson(`${API_BASE}/api/depositos/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateDeposito(token, payload) {
  return authJson(`${API_BASE}/api/depositos/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 5) INSUMOS
 * ======================= */
export async function apiGetInsumos(token) {
  const data = await authJson(`${API_BASE}/api/insumos/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateInsumo(token, payload) {
  return authJson(`${API_BASE}/api/insumos/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 6) STOCK
 * ======================= */
export async function apiGetStockLotes(token) {
  const data = await authJson(`${API_BASE}/api/stock/lotes/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiGetStockInventario(token) {
  const data = await authJson(`${API_BASE}/api/stock/inventario`, token);
  return Array.isArray(data) ? data : [data];
}

// alias
export async function apiGetInventario(token) {
  return apiGetStockInventario(token);
}

/* =========================
 * 7) PROVEEDORES
 * ======================= */
export async function apiGetProveedores(token) {
  const data = await authJson(`${API_BASE}/api/proveedores/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateProveedor(token, payload) {
  return authJson(`${API_BASE}/api/proveedores/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 8) ÓRDENES DE COMPRA
 * ======================= */
export async function apiGetOC(token) {
  const data = await authJson(`${API_BASE}/api/oc/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateOC(token, payload) {
  return authJson(`${API_BASE}/api/oc/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiGetOCDetalle(token, uuid) {
  const data = await authJson(`${API_BASE}/api/oc/${uuid}/detalle`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateOCDetalle(token, payload) {
  return authJson(`${API_BASE}/api/oc/detalle`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 9) RECEPCIONES
 * ======================= */
export async function apiGetRecepciones(token) {
  const data = await authJson(`${API_BASE}/api/recepciones/`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateRecepcion(token, payload) {
  return authJson(`${API_BASE}/api/recepciones/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiGetRecepcionDetalle(token, uuid) {
  const data = await authJson(`${API_BASE}/api/recepciones/${uuid}/detalle`, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateRecepcionDetalle(token, payload) {
  return authJson(`${API_BASE}/api/recepciones/detalle`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 10) SITIOS
 * ======================= */
export async function apiGetSitios(token, { limit = 50, offset = 0 } = {}) {
  const url = `${API_BASE}/api/sitios/?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
  const data = await authJson(url, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCrearSitio(token, payload) {
  return authJson(`${API_BASE}/api/sitios/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiGetSitio(token, id) {
  return authJson(`${API_BASE}/api/sitios/${id}`, token, { method: "GET" });
}

export async function apiPatchSitio(token, id, data) {
  return authJson(`${API_BASE}/api/sitios/${id}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function apiBajaSitio(token, id) {
  return authJson(`${API_BASE}/api/sitios/${id}/baja`, token, {
    method: "PATCH",
  });
}

/* =========================
 * 11) SERVIDORES
 * ======================= */
export async function apiGetServidores(token, { limit = 50, offset = 0 } = {}) {
  const url = `${API_BASE}/api/servidores/?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
  const data = await authJson(url, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiGetServidor(token, id) {
  return authJson(`${API_BASE}/api/servidores/${id}`, token, { method: "GET" });
}

export async function apiCreateServidor(token, payload) {
  return authJson(`${API_BASE}/api/servidores/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiUpdateServidor(token, id_servidor, payload) {
  return authJson(`${API_BASE}/api/servidores/${id_servidor}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 12) SITIOS-SERVIDORES
 * ======================= */
export async function apiGetSitiosServidores(token, { limit = 200, offset = 0 } = {}) {
  const url = `${API_BASE}/api/sitios-servidores/?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
  const data = await authJson(url, token);
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateSitioServidor(token, payload) {
  return authJson(`${API_BASE}/api/sitios-servidores/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiCloseSitioServidor(token, payload) {
  // payload: { id_sitio, id_servidor, valido_desde? }
  return authJson(`${API_BASE}/api/sitios-servidores/cerrar`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/* =========================
 * 13) USUARIOS
 * ======================= */
// Backend actual: GET /api/usuarios/ y POST /api/usuarios/
export async function apiGetUsuarios(token) {
  const data = await authJson(`${API_BASE}/api/usuarios/`, token, { method: "GET" });
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateUsuario(token, payload) {
  // payload: { email, username, password, nombre_completo? }
  return authJson(`${API_BASE}/api/usuarios/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// Si luego agregás PATCH en backend, dejá lista esta helper:
export async function apiUpdateUsuario(token, id_usuario, payload) {
  // payload: { nombre_completo?, estado?, password? } según backend
  return authJson(`${API_BASE}/api/usuarios/${id_usuario}`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload || {}),
  });
}

/* =========================
 * 14) USUARIO ↔ CLIENTES SCOPE
 * ======================= */
export async function apiGetUsuarioClientesScope(token, { limit = 200, offset = 0 } = {}) {
  const url = `${API_BASE}/api/usuario-clientes-scope/?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
  const data = await authJson(url, token, { method: "GET" });
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateUsuarioClienteScope(token, payload) {
  // payload: { id_usuario, id_cliente }
  return authJson(`${API_BASE}/api/usuario-clientes-scope/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteUsuarioClienteScope(token, { id_usuario, id_cliente }) {
  const url = `${API_BASE}/api/usuario-clientes-scope/?id_usuario=${encodeURIComponent(id_usuario)}&id_cliente=${encodeURIComponent(id_cliente)}`;
  return authJson(url, token, { method: "DELETE" });
}

/* =========================
 * 15) USUARIO ↔ SITIOS SCOPE
 * ======================= */
export async function apiGetUsuarioSitiosScope(token, { limit = 200, offset = 0 } = {}) {
  const url = `${API_BASE}/api/usuario-sitios-scope/?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
  const data = await authJson(url, token, { method: "GET" });
  return Array.isArray(data) ? data : [data];
}

export async function apiCreateUsuarioSitioScope(token, payload) {
  // payload: { id_usuario, id_sitio }
  return authJson(`${API_BASE}/api/usuario-sitios-scope/`, token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function apiDeleteUsuarioSitioScope(token, { id_usuario, id_sitio }) {
  const url = `${API_BASE}/api/usuario-sitios-scope/?id_usuario=${encodeURIComponent(id_usuario)}&id_sitio=${encodeURIComponent(id_sitio)}`;
  return authJson(url, token, { method: "DELETE" });
}

/* =========================
 * 15-bis) PATCH USUARIO ↔ SITIOS SCOPE
 * ======================= */
export async function apiPatchUsuarioSitioScope(token, payload) {
  // payload: {
  //   id_usuario_old, id_sitio_old,
  //   id_usuario_new?: number, id_sitio_new?: number
  // }
  return authJson(`${API_BASE}/api/usuario-sitios-scope/`, token, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
