export default function SectionCard({ title, extra, children }) {
  return (
    <div className="card" style={{ padding: "1.0rem 1.1rem" }}>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{title}</h3>
        {extra}
      </div>
      {children}
    </div>
  );
}
