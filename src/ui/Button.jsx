export default function Button({ as = "button", className = "", danger = false, ...props }) {
  const Comp = as;
  const cn = `${danger ? "btn btn-danger" : "btn"} ${className}`;
  return <Comp {...props} className={cn} />;
}
