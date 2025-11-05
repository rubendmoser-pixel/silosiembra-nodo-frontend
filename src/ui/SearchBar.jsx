import { LuSearch } from "react-icons/lu";

export default function SearchBar({ value, onChange, placeholder = "Buscar…" }) {
  return (
    <div
      className="row"
      style={{
        alignItems: "center",
        gap: 8,
        padding: ".35rem .6rem",
        border: "1px solid var(--border-subtle)",
        borderRadius: 999,
        background: "rgba(15,23,42,.25)",
        minWidth: 240,
      }}
    >
      <LuSearch style={{ opacity: 0.75 }} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ background: "transparent", border: 0, outline: "none", color: "#fff", width: 220 }}
      />
    </div>
  );
}
