import { createElement } from "react";

export function CornerMarks() {
  return <><i className="bp-corner bp-tl" /><i className="bp-corner bp-tr" /><i className="bp-corner bp-bl" /><i className="bp-corner bp-br" /></>;
}

export function BlueprintFrame({ as = "div", className = "", children, ...props }) {
  return createElement(as, { className: `bp-frame ${className}`, ...props }, <CornerMarks />, children);
}

export function Kicker({ children, muted = false }) {
  return <div className={`bp-kicker${muted ? " bp-kicker-muted" : ""}`}>{children}</div>;
}

export function Tag({ children, accent = false, outline = false }) {
  return <span className={`bp-tag${accent ? " bp-tag-accent" : ""}${outline ? " bp-tag-outline" : ""}`}>{children}</span>;
}

export function ProgressBar({ value, label }) {
  return <div className="bp-progress" aria-label={label} role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100"><i style={{ width: `${value}%` }} /></div>;
}

export function PageTitle({ kicker, title, subtitle, actions }) {
  return (
    <div className="bp-page-title">
      <div className="bp-page-title-copy"><Kicker>{kicker}</Kicker><h1>{title}</h1>{subtitle ? <p>{subtitle}</p> : null}</div>
      {actions ? <div className="bp-page-actions">{actions}</div> : null}
    </div>
  );
}

export function MetricGrid({ metrics }) {
  return <div className="bp-metric-grid">{metrics.map((metric) => <div className="bp-metric" key={metric.label}><Kicker muted>{metric.label}</Kicker><strong>{metric.value}</strong><span>{metric.trend}</span></div>)}</div>;
}

export function SectionHeading({ title, note, action }) {
  return <div className="bp-section-heading"><div><h3>{title}</h3>{note ? <span>{note}</span> : null}</div>{action}</div>;
}

export function EmptyState({ children }) {
  return <div className="bp-empty">{children}</div>;
}
