/* eslint-disable react-refresh/only-export-components */
// src/ui/toast.jsx
import { useEffect, useRef, useState } from "react";

/**
 * Uso:
 * const { toast, ToastHost } = useToast();
 * <ToastHost />
 * toast({ type: "success" | "error" | "info", title: "Título", message?: "Detalle" })
 */
export function useToast() {
  const [items, setItems] = useState([]);
  const idRef = useRef(0);

  function remove(id) {
    setItems((list) => list.filter((t) => t.id !== id));
  }

  function toast({ type = "info", title = "", message = "", timeoutMs = 3800 } = {}) {
    const id = ++idRef.current;
    setItems((list) => [...list, { id, type, title, message }]);
    window.setTimeout(() => remove(id), timeoutMs);
  }

  function ToastHost() {
    return (
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          zIndex: 9999,
          pointerEvents: "none", // no bloquea clicks del resto
        }}
      >
        {items.map((t) => (
          <ToastItem key={t.id} data={t} onClose={() => remove(t.id)} />
        ))}
      </div>
    );
  }

  return { toast, ToastHost };
}

function ToastItem({ data, onClose }) {
  const { type, title, message } = data;

  const palette =
    type === "success"
      ? { accent: "rgba(34,197,94,1)", border: "rgba(34,197,94,0.55)" }
      : type === "error"
      ? { accent: "rgba(244,63,94,1)", border: "rgba(244,63,94,0.55)" }
      : { accent: "rgba(56,189,248,1)", border: "rgba(56,189,248,0.55)" };

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      // CONTENEDOR con perspectiva → el hijo se ve 3D
      style={{
        perspective: 900,
        pointerEvents: "auto",
      }}
    >
      <div
        role="status"
        className="toast-3d"
        style={{
          display: "grid",
          gridTemplateColumns: "6px 1fr auto",
          alignItems: "start",
          gap: 12,
          minWidth: 300,
          maxWidth: 460,
          padding: "12px 14px",
          borderRadius: 14,

          // fondo casi sólido + leve gradiente para “volumen”
          background:
            "linear-gradient(180deg, rgba(10,14,22,0.98), rgba(10,14,22,0.96) 60%, rgba(7,10,16,0.96))",

          // borde color + bisel claro arriba (bisel = look 3D)
          border: `1px solid ${palette.border}`,
          boxShadow:
            // sombra principal + sombra de contacto + halo suave para “flotar”
            "0 26px 60px rgba(0,0,0,0.55), 0 8px 18px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.06) inset",
          color: "white",

          // 3D: un toque de tilt y pop al entrar
          transform: "translateY(6px) rotateX(4deg) rotateY(-3deg) scale(0.98)",
          transformStyle: "preserve-3d",
          animation: "toast-pop 220ms cubic-bezier(.2,.8,.2,1) forwards",
          willChange: "transform, box-shadow",
          position: "relative",
          overflow: "hidden",
        }}
        // hover: enderezamos y “acercamos” un poquito
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(0) rotateX(0deg) rotateY(0deg) scale(1)";
          e.currentTarget.style.boxShadow =
            "0 30px 70px rgba(0,0,0,0.6), 0 10px 22px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05) inset, 0 1px 0 rgba(255,255,255,0.07) inset";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform =
            "translateY(6px) rotateX(4deg) rotateY(-3deg) scale(0.98)";
          e.currentTarget.style.boxShadow =
            "0 26px 60px rgba(0,0,0,0.55), 0 8px 18px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.06) inset";
        }}
      >
        {/* barra lateral (acento) con leve glow → efecto “luz lateral” */}
        <div
          style={{
            width: 6,
            height: "100%",
            borderRadius: 6,
            background: palette.accent,
            boxShadow: `0 0 18px ${palette.accent}`,
            transform: "translateZ(24px)", // sobresale un poquito
          }}
        />

        {/* contenido */}
        <div style={{ lineHeight: 1.28, transform: "translateZ(16px)" }}>
          {title && (
            <div style={{ fontWeight: 800, fontSize: ".96rem", marginBottom: message ? 2 : 0 }}>
              {title}
            </div>
          )}
          {message ? <div style={{ fontSize: ".87rem", opacity: 0.98 }}>{message}</div> : null}
        </div>

        {/* botón cerrar */}
        <button
          onClick={onClose}
          title="Cerrar"
          aria-label="Cerrar notificación"
          style={{
            alignSelf: "start",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(148,163,184,0.5)",
            color: "white",
            borderRadius: 9,
            padding: "2px 8px",
            fontSize: 12,
            cursor: "pointer",
            transform: "translateZ(20px)",
          }}
        >
          ✕
        </button>

        {/* “sheen” diagonal muy sutil (reflejo) */}
        <div
          aria-hidden
          style={{
            content: '""',
            position: "absolute",
            top: -40,
            left: -60,
            width: 220,
            height: 220,
            background:
              "radial-gradient(ellipse at top left, rgba(255,255,255,0.08), transparent 55%)",
            transform: "rotate(-12deg) translateZ(8px)",
            pointerEvents: "none",
          }}
        />

        {/* keyframes inline */}
        <style>{`
          @keyframes toast-pop {
            0%   { opacity: 0; transform: translateY(12px) rotateX(8deg) rotateY(-5deg) scale(0.95); }
            60%  { opacity: 1; transform: translateY(0)    rotateX(3deg) rotateY(-2deg) scale(1.01); }
            100% { opacity: 1; transform: translateY(6px) rotateX(4deg) rotateY(-3deg) scale(0.98); }
          }
        `}</style>
      </div>
    </div>
  );
}
