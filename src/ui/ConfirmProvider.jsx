// src/ui/ConfirmProvider.jsx
import { createContext, useCallback, useContext, useState } from "react";

/**
 * Context + hook público
 */
const ConfirmContext = createContext(null);

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm debe usarse dentro de <ConfirmProvider>");
  }
  return ctx;
}

/**
 * Provider: expone una función confirm(opts) que devuelve una Promise<boolean>
 * Ejemplo:
 *   const confirm = useConfirm();
 *   const ok = await confirm({ title: 'Eliminar', message: '¿Seguro?' });
 */
export function ConfirmProvider({ children }) {
  const [state, setState] = useState({
    open: false,
    title: "",
    message: "",
    confirmText: "Aceptar",
    cancelText: "Cancelar",
    resolver: null, // (value:boolean) => void
  });

  const close = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
  }, []);

  const confirm = useCallback((opts = {}) => {
    return new Promise((resolve) => {
      setState({
        open: true,
        title: opts.title || "Confirmar",
        message: opts.message || "¿Deseás continuar?",
        confirmText: opts.confirmText || "Aceptar",
        cancelText: opts.cancelText || "Cancelar",
        resolver: resolve,
      });
    });
  }, []);

  const onConfirm = useCallback(() => {
    if (state.resolver) state.resolver(true);
    close();
  }, [state.resolver, close]);

  const onCancel = useCallback(() => {
    if (state.resolver) state.resolver(false);
    close();
  }, [state.resolver, close]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {/* Modal liviano inline (sin dependencias) */}
      {state.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-desc"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            display: "grid",
            placeItems: "center",
            zIndex: 1000,
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancel();
          }}
        >
          <div
            style={{
              width: "min(92vw, 460px)",
              background: "rgba(2,6,23,0.98)",
              border: "1px solid rgba(148,163,184,0.25)",
              borderRadius: 16,
              boxShadow: "0 25px 70px rgba(0,0,0,0.5)",
              padding: "1rem",
              color: "white",
            }}
          >
            <h3 id="confirm-title" style={{ margin: "0 0 .35rem 0", fontSize: "1.05rem" }}>
              {state.title}
            </h3>
            <p
              id="confirm-desc"
              style={{ margin: 0, opacity: 0.85, fontSize: ".95rem", lineHeight: 1.4 }}
            >
              {state.message}
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                marginTop: "0.9rem",
              }}
            >
              <button
                type="button"
                onClick={onCancel}
                className="btn-ghost"
                style={{
                  borderRadius: 10,
                  padding: ".5rem .9rem",
                  border: "1px solid rgba(148,163,184,0.35)",
                  background: "transparent",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                {state.cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="btn"
                style={{
                  borderRadius: 999,
                  padding: ".5rem 1rem",
                  border: "none",
                  background: "linear-gradient(135deg, #22c55e, #06b6d4)",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                {state.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
