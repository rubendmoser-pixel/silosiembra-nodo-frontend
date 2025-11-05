// src/mobile/MobileShell.jsx
import { useState } from "react";
import MobileInsumos from "./MobileInsumos";
import MobileStock from "./MobileStock";
import MobileDepositos from "./MobileDepositos";
import MobileProveedores from "./MobileProveedores";
import MobileOC from "./MobileOC";
import MobileRecepciones from "./MobileRecepciones";

const TABS = [
  { key: "insumos", label: "Insumos", icon: "📦" },
  { key: "stock", label: "Stock", icon: "📊" },
  { key: "depositos", label: "Dep.", icon: "🏬" },
  { key: "proveedores", label: "Prov.", icon: "🏭" },
  { key: "oc", label: "OC", icon: "🧾" },
  { key: "recep", label: "Recep.", icon: "📥" },
];

export default function MobileShell({ token, onLogout, onAuthError }) {
  const [tab, setTab] = useState("insumos");

  return (
    <div style={{ minHeight: "100vh", background: "#020617", color: "white" }}>
      {/* header fijo */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0.9rem 1rem",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(2,6,23,0.6)",
          backdropFilter: "blur(8px)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div>
          <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>CMDB-NODO</div>
          <div style={{ fontSize: "0.65rem", opacity: 0.6 }}>modo campo</div>
        </div>
        <button
          onClick={onLogout}
          style={{
            background: "rgba(248,250,252,0.03)",
            border: "1px solid rgba(248,250,252,0.08)",
            borderRadius: 999,
            color: "white",
            padding: "0.2rem 0.65rem",
            fontSize: "0.7rem",
          }}
        >
          Salir
        </button>
      </header>

      {/* 👇 main con scroll propio */}
      <main
        style={{
          padding: "1rem 1rem 4.5rem",
          // alto = todo el viewport - alto header (~60px) - alto bottom nav (~56px)
          height: "calc(100vh - 60px - 56px)",
          overflowY: "auto",
        }}
      >
        {tab === "insumos" && <MobileInsumos token={token} onAuthError={onAuthError} />}

        {tab === "stock" && <MobileStock token={token} onAuthError={onAuthError} />}

        {tab === "depositos" && <MobileDepositos token={token} onAuthError={onAuthError} />}

        {tab === "proveedores" && <MobileProveedores token={token} onAuthError={onAuthError} />}

        {tab === "oc" && <MobileOC token={token} onAuthError={onAuthError} />}

        {tab === "recep" && <MobileRecepciones token={token} onAuthError={onAuthError} />}
      </main>

      {/* bottom nav fijo */}
      <nav
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          display: "flex",
          background: "rgba(2,6,23,0.9)",
          borderTop: "1px solid rgba(255,255,255,0.03)",
          backdropFilter: "blur(10px)",
        }}
      >
        {TABS.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            style={{
              flex: 1,
              padding: "0.55rem 0.25rem 0.4rem",
              border: "none",
              background: "transparent",
              color: item.key === tab ? "white" : "rgba(255,255,255,0.45)",
              display: "flex",
              flexDirection: "column",
              gap: "0.1rem",
              alignItems: "center",
              fontSize: "0.6rem",
            }}
          >
            <span style={{ fontSize: "1.05rem" }}>{item.icon}</span>
            <span>{item.label}</span>
            {item.key === tab && (
              <span
                style={{
                  width: 20,
                  height: 2,
                  background: "#38bdf8",
                  borderRadius: 99,
                  marginTop: 2,
                }}
              />
            )}
          </button>
        ))}
      </nav>
    </div>
  );
}
