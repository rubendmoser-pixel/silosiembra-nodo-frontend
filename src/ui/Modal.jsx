// src/ui/Modal.jsx
import { useEffect } from "react";

export default function Modal({
  title = "",
  onClose,
  children,
  footer = null,
  // podés pasar estilos extra, pero dejamos un default más opaco/legible
  headerStyle,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      // Overlay MUCHO más oscuro y con blur suave
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.72)", // antes era más claro → ahora 72% opaco
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        padding: "16px",
        zIndex: 1000,
      }}
      onMouseDown={(e) => {
        // cerrar si clickea afuera del panel
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        // Panel con fondo casi sólido y borde más marcado
        style={{
          width: "min(720px, 96vw)",
          background: "rgba(10, 15, 25, 0.96)", // casi opaco
          border: "1px solid rgba(148,163,184,0.28)",
          borderRadius: 16,
          boxShadow:
            "0 30px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.03)",
          color: "white",
          display: "flex",
          flexDirection: "column",
          maxHeight: "86vh",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid rgba(148,163,184,0.20)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            ...headerStyle,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "1.05rem",
              fontWeight: 600,
              letterSpacing: 0.2,
            }}
          >
            {title}
          </h3>
          <div style={{ marginLeft: "auto" }}>
            <button
              onClick={onClose}
              className="btn-ghost"
              style={{
                borderRadius: 10,
                padding: ".35rem .6rem",
              }}
              aria-label="Cerrar"
              title="Cerrar"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            padding: "14px 16px",
            overflow: "auto",
          }}
        >
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            style={{
              padding: "12px 16px",
              borderTop: "1px solid rgba(148,163,184,0.20)",
              background: "rgba(2,6,23,0.35)", // leve contraste con el body
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
