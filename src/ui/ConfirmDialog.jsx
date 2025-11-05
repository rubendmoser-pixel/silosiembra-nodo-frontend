import Modal from "./Modal.jsx";

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  onCancel,
  tone = "danger",
  title = "Confirmar",
  message,
  confirmLabel = "Eliminar",
  cancelLabel = "Cancelar",
  confirming = false,
  children,
}) {
  if (!open) return null;

  const headerTone =
    tone === "danger"
      ? "rgba(239,68,68,.65)"
      : tone === "warn"
        ? "rgba(217,119,6,.65)"
        : "var(--border-subtle)";

  const Box = ({ children }) => (
    <div
      style={{
        background:
          tone === "danger"
            ? "rgba(239,68,68,.12)"
            : tone === "warn"
              ? "rgba(217,119,6,.12)"
              : "rgba(148,163,184,.08)",
        border: `1px solid ${headerTone}`,
        borderRadius: 12,
        padding: "12px 14px",
        lineHeight: 1.5,
      }}
    >
      {children}
    </div>
  );

  return (
    <Modal
      title={title}
      onClose={onClose}
      headerStyle={{ borderBottom: `2px solid ${headerTone}`, paddingBottom: 10 }}
      footer={
        <>
          <button className="btn-ghost" onClick={onCancel ?? onClose} disabled={confirming}>
            {cancelLabel}
          </button>
          <button
            className={`btn ${tone === "danger" ? "btn-danger" : ""}`}
            onClick={onConfirm}
            disabled={confirming}
          >
            {confirming ? "Procesando…" : confirmLabel}
          </button>
        </>
      }
    >
      <Box>{children ?? <p style={{ margin: 0 }}>{message}</p>}</Box>
    </Modal>
  );
}
