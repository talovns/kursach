export default function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="topbar">
      <div className="page-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {actions && <div className="topbar-actions">{actions}</div>}
    </div>
  );
}
