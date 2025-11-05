// src/Login.jsx
import { useMemo, useState } from "react";
import { apiLogin } from "./api";

export default function Login({ onSuccess }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin"); // test
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = useMemo(() => username.trim() && password.length > 0, [username, password]);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const u = (username || "").trim();
    const p = password || "";

    // DEBUG
    console.log("LOGIN DEBUG →", {
      u,
      p,
      uLen: u.length,
      pLen: p.length,
      charsP: [...p].map((c) => c.charCodeAt(0)),
    });

    if (!u || !p) {
      setError("Completá usuario y contraseña");
      return;
    }

    apiLogin(u, p)
      .then((data) => {
        if (!data || !data.access_token) throw new Error("Respuesta de login inválida");
        localStorage.setItem("access_token", data.access_token);
        onSuccess?.(data.access_token);
      })
      .catch((err) => setError(err?.message || "Credenciales inválidas"));
  }

  return (
    <div style={bgWrapStyle}>
      {/* estilos locales para animaciones */}
      <style>{keyframesCSS}</style>

      <div style={glassWrapStyle}>
        {/* Borde degradado animado */}
        <div style={glowBorderStyle} aria-hidden="true" />

        <form onSubmit={handleSubmit} style={cardStyle}>
          {/* Logo + título */}
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <div style={logoRingStyle}>
              <img
                src="/logo.png"
                alt="Nodo"
                width={64}
                height={64}
                style={logoImgStyle}
                draggable={false}
              />
            </div>

            <h1 style={titleStyle}>
              <span>CMDB</span>
              <span style={{ opacity: 0.75, margin: "0 6px" }}>·</span>
              <span>NODO</span>
            </h1>
            <div style={subtitleStyle}>Acceso seguro al panel</div>
          </div>

          <label style={labelStyle}>Usuario</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={inputStyle}
            autoComplete="username"
            placeholder="admin"
          />

          <label style={labelStyle}>Contraseña</label>
          <div style={{ position: "relative" }}>
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ ...inputStyle, paddingRight: 36 }}
              autoComplete="current-password"
              placeholder="admin"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
              style={eyeBtnStyle}
            >
              {showPass ? "🙈" : "👁️"}
            </button>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            style={{ ...submitBtnStyle, opacity: canSubmit ? 1 : 0.6, cursor: canSubmit ? "pointer" : "not-allowed" }}
          >
            Entrar
          </button>

          {error && (
            <div role="alert" style={errorStyle}>
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

/* ================== Estilos ================== */

const bgWrapStyle = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  background:
    "radial-gradient(1200px 800px at 15% -10%, rgba(34,197,94,.22) 0%, transparent 45%), radial-gradient(900px 650px at 110% 0%, rgba(6,182,212,.18) 0%, transparent 55%), #020617",
  overflow: "hidden",
  position: "relative",
};

const glassWrapStyle = {
  position: "relative",
  padding: 2,
  borderRadius: 20,
  background: "linear-gradient(180deg, rgba(255,255,255,.08), rgba(255,255,255,.02))",
};

const glowBorderStyle = {
  position: "absolute",
  inset: -2,
  borderRadius: 22,
  background:
    "conic-gradient(from 0deg, rgba(34,197,94,.85), rgba(6,182,212,.85), rgba(34,197,94,.85))",
  filter: "blur(14px) saturate(120%)",
  opacity: 0.5,
  animation: "spin 8s linear infinite",
  zIndex: 0,
};

const cardStyle = {
  position: "relative",
  zIndex: 1,
  width: 340,
  padding: "1.3rem 1.4rem 1.15rem",
  borderRadius: 18,
  background: "rgba(15,23,42,0.92)",
  border: "1px solid rgba(148,163,184,0.18)",
  boxShadow: "0 25px 55px rgba(0,0,0,.45)",
  backdropFilter: "blur(6px)",
  color: "white",
};

const logoRingStyle = {
  width: 86,
  height: 86,
  margin: "0 auto 8px",
  borderRadius: "50%",
  position: "relative",
  background:
    "radial-gradient(closest-side, rgba(34,197,94,.35), rgba(34,197,94,.08) 65%, transparent 70%)",
  boxShadow:
    "0 0 14px rgba(34,197,94,.55), 0 10px 28px rgba(0,0,0,.45), inset 0 0 14px rgba(34,197,94,.35)",
  display: "grid",
  placeItems: "center",
  animation: "pulse 2.6s ease-in-out infinite",
};

const logoImgStyle = {
  width: 58,
  height: 58,
  objectFit: "contain",
  filter:
    "drop-shadow(0 0 10px rgba(34,197,94,.55)) drop-shadow(0 8px 20px rgba(0,0,0,.45))",
  userSelect: "none",
};

const titleStyle = {
  margin: "6px 0 2px",
  fontSize: "1.25rem",
  fontWeight: 800,
  letterSpacing: ".5px",
  background: "linear-gradient(90deg, #22c55e, #06b6d4)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  textShadow: "0 0 18px rgba(34,197,94,.25)",
};

const subtitleStyle = {
  fontSize: ".82rem",
  opacity: 0.85,
  color: "rgba(226,232,240,.95)",
};

const labelStyle = {
  fontSize: ".72rem",
  opacity: 0.75,
  display: "block",
  marginTop: "0.6rem",
  marginBottom: "0.2rem",
};

const inputStyle = {
  width: "100%",
  background: "rgba(2,6,23,0.45)",
  border: "1px solid rgba(148,163,184,0.35)",
  borderRadius: 12,
  padding: "0.5rem 0.65rem",
  color: "white",
  fontSize: "0.9rem",
  outline: "none",
  transition: "border .12s ease, box-shadow .12s ease",
};

const eyeBtnStyle = {
  position: "absolute",
  right: 6,
  top: "50%",
  transform: "translateY(-50%)",
  borderRadius: 8,
  border: "1px solid rgba(148,163,184,.25)",
  background: "rgba(2,6,23,.35)",
  color: "white",
  padding: "2px 6px",
  cursor: "pointer",
};

const submitBtnStyle = {
  width: "100%",
  marginTop: "1rem",
  background:
    "linear-gradient(135deg, rgba(34,197,94,1), rgba(6,182,212,1))",
  border: "none",
  borderRadius: 999,
  padding: "0.55rem 0.5rem",
  color: "white",
  fontWeight: 700,
  letterSpacing: ".2px",
  boxShadow:
    "0 0 18px rgba(34,197,94,.45), 0 10px 30px rgba(6,182,212,.25)",
  transition: "transform .12s ease, box-shadow .12s ease, filter .12s ease",
};
submitBtnStyle[":hover"] = undefined; // (nota: CSS pseudo no aplica en inline)

const errorStyle = {
  marginTop: "0.8rem",
  padding: "0.55rem 0.7rem",
  borderRadius: 10,
  background: "rgba(239,68,68,0.16)",
  border: "1px solid rgba(239,68,68,0.55)",
  color: "#fff",
  fontSize: ".86rem",
  boxShadow: "0 12px 26px rgba(239,68,68,.15)",
};

/* Keyframes inlined */
const keyframesCSS = `
@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 0 12px rgba(34,197,94,.45), inset 0 0 12px rgba(34,197,94,.28); }
  50% { transform: scale(1.04); box-shadow: 0 0 22px rgba(34,197,94,.65), inset 0 0 16px rgba(34,197,94,.4); }
}
/* Hover para el botón usando class hook */
button[type="submit"]:hover {
  transform: translateY(-1px);
  box-shadow: 0 0 22px rgba(34,197,94,.55), 0 14px 34px rgba(6,182,212,.32);
  filter: saturate(1.05);
}
input:focus {
  border-color: rgba(34,197,94,.65);
  box-shadow: 0 0 0 3px rgba(34,197,94,.2);
}
`;

