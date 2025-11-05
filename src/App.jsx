// --- ENCABEZADO CORRECTO DE App.jsx ---
import { useEffect, useMemo, useRef, useState } from "react";
import Login from "./Login";
import MobileShell from "./mobile/MobileShell";
import DesktopPanel from "./pc/DesktopPanel";
import DesktopClientes from "./pc/DesktopClientes";
import DesktopSitios from "./pc/DesktopSitios";
import DesktopServidores from "./pc/DesktopServidores";
import DesktopSitiosServidores from "./pc/DesktopSitiosServidores";
import DesktopUsuarios from "./pc/DesktopUsuarios";
import DesktopUsuarioClientesScope from "./pc/DesktopUsuarioClientesScope";
import DesktopUsuarioSitiosScope from "./pc/DesktopUsuarioSitiosScope";

import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

// ✅ nuevo kit de estilos UI (tema + componentes base)
import "./ui/_theme.css";
import "./ui/index.css";

// tu css de layout existente (sidebar/topbar/grids)
import "./index.css";

/* ===========================
 * Iconos (react-icons/lu)
 * =========================== */
import {
  LuLayoutDashboard,
  LuUsers,
  LuBuilding2,
  LuServer,
  LuLink2,
  LuUserCog,
  LuUserCheck,
  LuUser,
  LuPackage,
  LuBoxes,
  LuWarehouse,
  LuFileText,
  LuClipboardList,
  LuPackageCheck,
  LuBox,
  LuHardDrive,
  LuListChecks,
  LuScanLine,
  LuThermometerSnowflake,
  LuFan,
  LuCircuitBoard,
  LuCloudUpload,
  LuQrCode,
  LuSettings,
  LuSearch,
  LuChevronDown,
} from "react-icons/lu";

const ICONS = {
  // dashboard
  panel: LuLayoutDashboard,

  // cmdb
  clientes: LuUsers,
  sitios: LuBuilding2,
  servidores: LuServer,
  "sitios-servidores": LuLink2,
  usuarios: LuUserCog,
  "usuario-clientes-scope": LuUserCheck,
  "usuario-sitios-scope": LuUser,

  // compras / stock
  insumos: LuPackage,
  proveedores: LuBoxes,
  depositos: LuWarehouse,
  oc: LuFileText,
  recepciones: LuClipboardList,
  "stock-lotes": LuPackageCheck,
  "stock-inventario": LuBox,

  // hw / infra
  "hw-categorias": LuHardDrive,
  "hw-modelos": LuListChecks,
  invernaderos: LuScanLine,
  modulos: LuCircuitBoard,
  camaras: LuScanLine,
  higrometros: LuThermometerSnowflake,
  secadores: LuFan,

  // telemetría
  "modulo-lecturas": LuCircuitBoard,
  "higrometro-lecturas": LuThermometerSnowflake,
  "secador-lecturas": LuFan,

  // ota / qr
  "firmware-builds": LuCloudUpload,
  "firmware-deploy": LuCloudUpload,
  qr: LuQrCode,
};

const MENU = [
  {
    id: "dashboard",
    label: "Dashboard",
    items: [{ id: "panel", label: "Panel" }],
  },
  {
    id: "cmdb",
    label: "CMDB",
    items: [
      { id: "clientes", label: "Clientes" },
      { id: "sitios", label: "Sitios" },
      { id: "servidores", label: "Servidores" },
      { id: "sitios-servidores", label: "Sitios-Serv." },
      { id: "usuarios", label: "Usuarios" },
      { id: "usuario-clientes-scope", label: "Scope clientes" },
      { id: "usuario-sitios-scope", label: "Scope sitios" },
    ],
  },
  {
    id: "compras",
    label: "Compras / Stock",
    items: [
      { id: "insumos", label: "Insumos" },
      { id: "proveedores", label: "Proveedores" },
      { id: "depositos", label: "Depósitos" },
      { id: "oc", label: "Órdenes compra" },
      { id: "recepciones", label: "Recepciones" },
      { id: "stock-lotes", label: "Stock - lotes" },
      { id: "stock-inventario", label: "Stock - inventario" },
    ],
  },
  {
    id: "hw",
    label: "HW / Infra",
    items: [
      { id: "hw-categorias", label: "HW categorías" },
      { id: "hw-modelos", label: "HW modelos" },
      { id: "invernaderos", label: "Invernaderos" },
      { id: "modulos", label: "Módulos" },
      { id: "camaras", label: "Cámaras" },
      { id: "higrometros", label: "Higrómetros" },
      { id: "secadores", label: "Secadores" },
    ],
  },
  {
    id: "telemetria",
    label: "Telemetría",
    items: [
      { id: "modulo-lecturas", label: "Módulo lecturas" },
      { id: "higrometro-lecturas", label: "Higrómetro lecturas" },
      { id: "secador-lecturas", label: "Secador lecturas" },
    ],
  },
  {
    id: "ota",
    label: "OTA / QR",
    items: [
      { id: "firmware-builds", label: "Firmware builds" },
      { id: "firmware-deploy", label: "Firmware deploy" },
      { id: "qr", label: "QR" },
    ],
  },
];

/* ===============================
 * Componentes locales
 * =============================== */
function Topbar({
  breadcrumb,
  searchValue,
  onSearchChange,
  onLogout,
  searchRef,
  onToggleSidebar,
  collapsed,
}) {
  return (
    <div className="topbar" role="banner">
      {/* Toggle sidebar */}
      <button
        className="btn-ghost"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: ".35rem .55rem",
          borderRadius: 10,
        }}
        onClick={onToggleSidebar}
        title={collapsed ? "Expandir menú" : "Colapsar menú"}
        aria-label={collapsed ? "Expandir menú lateral" : "Colapsar menú lateral"}
      >
        {collapsed ? <LuChevronRight /> : <LuChevronLeft />}
      </button>

      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="title" style={{ display: "flex", gap: 6 }}>
        <span>{breadcrumb.join(" / ")}</span>
      </nav>

      <div className="spacer" />

      {/* Buscador global del menú */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "color-mix(in oklab, var(--bg-root, rgba(15,23,42,1)) 35%, transparent)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 999,
            padding: "0.2rem 0.6rem",
            minWidth: 260,
            maxWidth: 420,
          }}
          role="search"
          aria-label="Buscar vistas o secciones"
        >
          <LuSearch style={{ opacity: 0.75 }} />
          <input
            ref={searchRef}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar vistas o secciones…"
            className="search"
            style={{ background: "transparent", border: "none", outline: "none", width: "100%" }}
            title="Ctrl+/"
          />
          <kbd
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 11,
              padding: "2px 6px",
              borderRadius: 6,
              border: "1px solid var(--border-subtle)",
              color: "var(--text-2)",
              background: "rgba(2,6,23,0.35)",
            }}
          >
            Ctrl+/
          </kbd>
        </div>

        <button onClick={onLogout} className="btn-ghost" style={{ borderRadius: 10 }}>
          Salir
        </button>
      </div>
    </div>
  );
}

function Group({ group, items, open, onToggle, activeView, onSelect }) {
  return (
    <div className="nav-group">
      <button
        className="nav-group-header"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`group-${group.id}`}
        style={{ width: "100%", background: "transparent", border: 0, textAlign: "left" }}
      >
        <span>{group.label}</span>
        <LuChevronDown
          size={16}
          style={{
            transition: "transform .18s ease",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            opacity: 0.7,
            float: "right",
          }}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="nav-items" id={`group-${group.id}`} role="group" aria-label={group.label}>
          {items.map((item) => {
            const Icon = ICONS[item.id] || LuSettings;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`nav-btn ${active ? "active" : ""}`}
                aria-current={active ? "page" : undefined}
                title={item.label}
              >
                <span className="nav-icon" aria-hidden="true">
                  <Icon size={16} />
                </span>
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===============================
 * App principal
 * =============================== */

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [activeView, setActiveView] = useState("panel");
  const [isMobile, setIsMobile] = useState(false);

  // buscador del Topbar (filtra el menú)
  const [menuQuery, setMenuQuery] = useState("");
  const searchRef = useRef(null);

  // colapso de sidebar
  const [collapsed, setCollapsed] = useState(false);

  // grupos abiertos (set de ids)
  const [openGroups, setOpenGroups] = useState(() => {
    const owner = MENU.find((g) => g.items.some((i) => i.id === "panel"));
    return new Set(owner ? [owner.id] : [MENU[0].id]);
  });

  useEffect(() => {
    const m = window.matchMedia("(max-width: 900px)");
    const update = () => setIsMobile(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, []);

  // Atajo Ctrl + /
  useEffect(() => {
    const onKey = (e) => {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      const combo = (isMac ? e.metaKey : e.ctrlKey) && e.key === "/";
      if (combo) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleLogin = (tok) => {
    setToken(tok);
    localStorage.setItem("token", tok);
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  const handleAuthError = () => {
    handleLogout();
  };

  // Al cambiar de vista, garantizamos que el grupo dueño quede abierto
  useEffect(() => {
    const owner = MENU.find((g) => g.items.some((i) => i.id === activeView));
    if (owner && !openGroups.has(owner.id)) {
      setOpenGroups((prev) => new Set([...prev, owner.id]));
    }
  }, [activeView, openGroups]);

  // Breadcrumb
  const currentCrumbs = useMemo(() => {
    for (const group of MENU) {
      const found = group.items.find((i) => i.id === activeView);
      if (found) return [group.label, found.label];
    }
    return ["Dashboard", "Panel"];
  }, [activeView]);

  // Menú filtrado por query
  const filteredMenu = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return MENU;
    return MENU.map((group) => {
      const items = group.items.filter(
        (i) => i.label.toLowerCase().includes(q) || i.id.toLowerCase().includes(q)
      );
      return { ...group, items };
    }).filter((g) => g.items.length > 0);
  }, [menuQuery]);

  // 1) sin token → login
  if (!token) {
    return <Login onSuccess={handleLogin} />;
  }

  // 2) móvil → UI móvil existente
  if (isMobile) {
    return <MobileShell token={token} onLogout={handleLogout} onAuthError={handleAuthError} />;
  }

  // 3) PC → layout grid con clases del CSS
  const appClass = `app${collapsed ? " collapsed" : ""}`;

  return (
    <div className={appClass}>
      {/* Sidebar */}
      <aside className="sidebar" aria-label="Menú lateral">
        <div className="sidebar-inner">
          <div className="brand">
  <img
    src="/logo.png"
    alt="Nodo"
    className="brand-logo"
    width={28}
    height={28}
    decoding="async"
    loading="eager"
  />
  <span>CMDB-NODO</span>
</div>


          <div className="collapse">
            <span>{collapsed ? "Expandir menú" : "Colapsar menú"}</span>
            <button onClick={() => setCollapsed((v) => !v)} aria-label="Alternar colapso del menú">
              {collapsed ? <LuChevronRight /> : <LuChevronLeft />}
            </button>
          </div>

          <nav className="nav" role="navigation" aria-label="Secciones">
            {(menuQuery ? filteredMenu : MENU).map((group) => {
              const groupItems =
                (menuQuery ? filteredMenu.find((g) => g.id === group.id)?.items : group.items) ||
                [];
              const isOpen = menuQuery ? true : openGroups.has(group.id);

              return (
                <Group
                  key={group.id}
                  group={group}
                  items={groupItems}
                  open={isOpen}
                  onToggle={() => {
                    if (menuQuery) return; // en modo búsqueda no togglear
                    setOpenGroups((prev) => {
                      const next = new Set(prev);
                      if (next.has(group.id)) next.delete(group.id);
                      else next.add(group.id);
                      return next;
                    });
                  }}
                  activeView={activeView}
                  onSelect={(id) => setActiveView(id)}
                />
              );
            })}
          </nav>

          <div style={{ marginTop: "auto", padding: "1rem" }}>
            <button
              onClick={handleLogout}
              className="btn-ghost"
              style={{
                width: "100%",
                borderRadius: 999,
                color: "var(--text-1)",
                padding: "0.5rem 0",
                fontSize: "0.9rem",
                cursor: "pointer",
              }}
            >
              Salir
            </button>
          </div>
        </div>
      </aside>

      {/* Topbar */}
      <Topbar
        breadcrumb={currentCrumbs}
        searchValue={menuQuery}
        onSearchChange={setMenuQuery}
        onLogout={handleLogout}
        searchRef={searchRef}
        onToggleSidebar={() => setCollapsed((v) => !v)}
        collapsed={collapsed}
      />

      {/* Contenido */}
      <main className="content" role="main">
        {activeView === "panel" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopPanel token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "clientes" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopClientes token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "sitios" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopSitios token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "servidores" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopServidores token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "sitios-servidores" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopSitiosServidores token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "usuarios" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopUsuarios token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "usuario-clientes-scope" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopUsuarioClientesScope token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {activeView === "usuario-sitios-scope" && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <DesktopUsuarioSitiosScope token={token} onAuthError={handleAuthError} />
          </div>
        )}

        {/* placeholders sin inventar endpoints */}
        {![
          "panel",
          "clientes",
          "sitios",
          "servidores",
          "sitios-servidores",
          "usuarios",
          "usuario-clientes-scope",
          "usuario-sitios-scope",
        ].includes(activeView) && (
          <div className="card" style={{ padding: "1.2rem 1.5rem" }}>
            <h2 style={{ marginTop: 0 }}>{activeView}</h2>
            <p style={{ opacity: 0.8, fontSize: "1rem" }}>
              Vista en construcción. Cuando definas el endpoint /api/... la integramos.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
