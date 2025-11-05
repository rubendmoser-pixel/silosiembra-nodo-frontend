export default function PageShell({ title, actions, children }) {
  return (
    <section className="col" style={{ gap: 12 }}>
      <div className="row" style={{ alignItems: "center", justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <div className="row">{actions}</div>
      </div>
      {children}
    </section>
  );
}
