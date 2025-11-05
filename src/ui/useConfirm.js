// src/ui/useConfirm.js
import { useState, useCallback } from "react";
import ConfirmDialog from "./ConfirmDialog.jsx";

export default function useConfirm() {
  const [state, setState] = useState({
    open: false,
    tone: "neutral",
    title: "Confirmar",
    message: "",
    confirmLabel: "Aceptar",
    cancelLabel: "Cancelar",
    _resolver: null,
  });
  const [confirming, setConfirming] = useState(false);

  const confirm = useCallback((opts = {}) => {
    return new Promise((resolve) => {
      setState({
        open: true,
        tone: opts.tone || "neutral",
        title: opts.title || "Confirmar",
        message: opts.message || "",
        confirmLabel: opts.confirmLabel || "Aceptar",
        cancelLabel: opts.cancelLabel || "Cancelar",
        _resolver: resolve,
      });
    });
  }, []);

  const onClose = useCallback(() => {
    setState((s) => {
      s._resolver?.(false);
      return { ...s, open: false, _resolver: null };
    });
  }, []);

  const onConfirm = useCallback(async (handler) => {
    setConfirming(true);
    try {
      if (handler) await handler();
      setState((s) => {
        s._resolver?.(true);
        return { ...s, open: false, _resolver: null };
      });
    } finally {
      setConfirming(false);
    }
  }, []);

  // componente que hay que renderizar una vez
  const ConfirmUI = (
    <ConfirmDialog
      open={state.open}
      tone={state.tone}
      title={state.title}
      message={state.message}
      confirmLabel={state.confirmLabel}
      cancelLabel={state.cancelLabel}
      confirming={confirming}
      onConfirm={() => onConfirm()}
      onCancel={onClose}
      onClose={onClose}
    />
  );

  return { confirm, ConfirmUI, setConfirming, setState };
}
