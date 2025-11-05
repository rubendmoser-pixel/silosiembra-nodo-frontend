import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, info: null };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    // opcional: enviar a logging externo
    // console.error(error, info);
    this.setState({ info });
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        style={{
          border: "1px solid rgba(239,68,68,0.45)",
          background: "rgba(239,68,68,0.12)",
          color: "#fff",
          padding: "1rem",
          borderRadius: 12,
        }}
      >
        <h3 style={{ marginTop: 0 }}>Ups, algo falló</h3>
        <p>Recargá la página o volvé al Panel. Si persiste, contactá soporte.</p>
        <button onClick={() => location.reload()} className="btn">
          Recargar
        </button>
      </div>
    );
  }
}
