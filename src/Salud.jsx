// src/Salud.jsx
import { useEffect, useState } from "react";
import { apiSalud } from "./api";

export default function Salud() {
  const [estado, setEstado] = useState("cargando...");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiSalud();
        // según tu backend es algo tipo {"status": "ok"}
        setEstado(data.status || "ok");
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  if (error) {
    return <p style={{ color: "red" }}>Salud: {error}</p>;
  }

  return <p>Salud: ✅ {estado}</p>;
}
