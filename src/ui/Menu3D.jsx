import "./Menu3D.css";

export default function Menu3D({ items = [], onSelect }) {
  return (
    <div className="menu3d-grid" role="menu" aria-label="Secciones">
      {items.map((it) => (
        <button
          key={it.id}
          className="menu3d-tile"
          role="menuitem"
          onClick={() => onSelect?.(it.id)}
          title={it.hint || it.label}
        >
          <div className="menu3d-icon">{it.icon}</div>
          <div className="menu3d-texts">
            <h4>{it.label}</h4>
            {it.hint && <p>{it.hint}</p>}
          </div>
        </button>
      ))}
    </div>
  );
}
