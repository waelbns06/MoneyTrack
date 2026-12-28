import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  BriefcaseBusiness,
  House,
  ShoppingBasket,
  Bus,
  Clapperboard,
  HeartPulse,
  ShoppingBag,
  Shapes,
  CarFront,
  Plane,
  Target,
  Ellipsis,
  Check,
  Info,
  Trash2,
  Pencil,
  History,
} from "lucide-react";
import {
  money,
  dateLabel,
  monthLabel,
  shiftMonth,
  saved,
  monthsUntil,
} from "../domain";
Chart.register(...registerables);
Chart.defaults.font.family = "Inter, system-ui, sans-serif";
Chart.defaults.color = "#718096";
Chart.defaults.animation = false;
export const icons = {
  Trabajo: BriefcaseBusiness,
  Vivienda: House,
  Alimentación: ShoppingBasket,
  Transporte: Bus,
  Ocio: Clapperboard,
  Salud: HeartPulse,
  Compras: ShoppingBag,
  Otros: Shapes,
};
export const colors = {
  Trabajo: "#19ac7b",
  Vivienda: "#5986c9",
  Alimentación: "#20ae82",
  Transporte: "#e6ab55",
  Ocio: "#9980cc",
  Salud: "#db7b8f",
  Compras: "#7ea7a5",
  Otros: "#97a3b5",
};
export function Button({
  children,
  icon: Icon,
  variant = "",
  className = "",
  ...rest
}) {
  return (
    <button className={`button ${variant} ${className}`} {...rest}>
      {Icon && <Icon size={17} />}
      <span>{children}</span>
    </button>
  );
}
export function IconButton({ icon: Icon, label, ...rest }) {
  return (
    <button className="icon-button" aria-label={label} title={label} {...rest}>
      <Icon size={17} />
    </button>
  );
}
export function CategoryIcon({ category }) {
  const Icon = icons[category] || Shapes;
  return (
    <span
      className="category-icon"
      style={{ "--category": colors[category] || "#718096" }}
    >
      <Icon size={19} />
    </span>
  );
}
export function Heading({ eyebrow, title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
export function Period({ month, onChange }) {
  return (
    <div className="period">
      <IconButton
        icon={ChevronLeft}
        label="Mes anterior"
        onClick={() => onChange(shiftMonth(month, -1))}
      />
      <label>
        <span>{monthLabel(month)}</span>
        <input
          aria-label="Mes seleccionado"
          type="month"
          min="1900-01"
          max="2200-12"
          value={month}
          onChange={(e) => e.target.value && onChange(e.target.value)}
        />
      </label>
      <IconButton
        icon={ChevronRight}
        label="Mes siguiente"
        onClick={() => onChange(shiftMonth(month, 1))}
      />
    </div>
  );
}
export function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function Empty({
  title = "Todavía no hay datos",
  text,
  action,
  icon: Icon = Shapes,
}) {
  return (
    <div className="empty">
      <span>
        <Icon size={28} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function Notice({ children }) {
  return (
    <div className="notice" role="status">
      <Info size={18} />
      <span>{children}</span>
    </div>
  );
}
export function Stat({
  label,
  value,
  detail,
  icon: Icon,
  accent = "",
  children,
}) {
  return (
    <article className={`stat ${accent}`}>
      <div className="stat-label">
        {label}
        <span className="stat-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <div className="stat-detail">{children || detail}</div>
    </article>
  );
}
export function ChartView({ config, label, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const chart = new Chart(ref.current, config);
    return () => chart.destroy();
  }, [config]);
  return (
    <div className={`chart ${className}`}>
      <canvas ref={ref} role="img" aria-label={label} />
    </div>
  );
}
export function TransactionTable({ rows, onEdit, onDelete, compact = false }) {
  if (!rows.length)
    return (
      <Empty
        title="Todo empieza con un movimiento"
        text="Añade tus ingresos y gastos para verlos aquí."
      />
    );
  return (
    <div className="table-scroll">
      <table className={`transactions ${compact ? "compact" : ""}`}>
        <thead>
          <tr>
            <th>Concepto</th>
            {!compact && <th>Categoría</th>}
            <th>Fecha</th>
            <th className="align-right">Importe</th>
            {onEdit && (
              <th>
                <span className="sr-only">Acciones</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <td>
                <div className="transaction-name">
                  <CategoryIcon category={t.category} />
                  <div>
                    <strong>{t.name}</strong>
                    <small>
                      {compact
                        ? t.category
                        : t.fixed
                          ? "Gasto fijo"
                          : t.type === "income"
                            ? "Ingreso"
                            : "Gasto variable"}
                    </small>
                  </div>
                </div>
              </td>
              {!compact && (
                <td>
                  <span className="tag">{t.category}</span>
                </td>
              )}
              <td className="date-cell">{dateLabel(t.date)}</td>
              <td className={`amount ${t.type === "income" ? "positive" : ""}`}>
                {t.type === "income" ? "+" : "−"}
                {money(t.amount)}
              </td>
              {onEdit && (
                <td>
                  <div className="row-actions">
                    <IconButton
                      icon={Pencil}
                      label={`Editar ${t.name}`}
                      onClick={() => onEdit(t)}
                    />
                    <IconButton
                      icon={Trash2}
                      label={`Eliminar ${t.name}`}
                      onClick={() => onDelete(t)}
                    />
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function GoalCard({
  goal,
  onContribute,
  onEdit,
  onHistory,
  compact = false,
}) {
  const value = saved(goal),
    pct = Math.min(100, (value / goal.target) * 100),
    months = monthsUntil(goal.date);
  const Icon = { car: CarFront, travel: Plane, home: House, other: Target }[
    goal.kind
  ];
  return (
    <article
      className={`goal-card ${goal.kind} ${compact ? "compact-goal" : ""}`}
    >
      <div className="goal-art">
        <span className="art-ring r1" />
        <span className="art-ring r2" />
        <Icon strokeWidth={1.2} size={compact ? 68 : 90} />
        <span className="goal-type">
          {
            {
              car: "Un nuevo camino",
              travel: "Tu próxima aventura",
              home: "Un lugar para ti",
              other: "Algo que te ilusiona",
            }[goal.kind]
          }
        </span>
        {onEdit && (
          <button
            className="goal-menu icon-button"
            aria-label={`Editar ${goal.name}`}
            onClick={() => onEdit(goal)}
          >
            <Pencil size={16} />
          </button>
        )}
      </div>
      <div className="goal-content">
        <div className="goal-title">
          <h3>{goal.name}</h3>
          <span>{Math.round(pct)} %</span>
        </div>
        <div className="goal-amount">
          <strong>{money(value)}</strong>
          <span> de {money(goal.target)}</span>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-label={`Progreso de ${goal.name}`}
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: pct + "%" }} />
        </div>
        <div className="goal-meta">
          <span>
            {dateLabel(goal.date)} {goal.date.slice(0, 4)}
          </span>
          <span>
            {pct >= 100
              ? "¡Objetivo completado!"
              : months
                ? `${money(Math.ceil((goal.target - value) / months))}/mes`
                : "Revisa tu fecha objetivo"}
          </span>
        </div>
        <div className="goal-actions">
          <Button
            variant="soft"
            icon={pct >= 100 ? Check : Plus}
            disabled={pct >= 100}
            onClick={() => onContribute(goal)}
          >
            {pct >= 100 ? "Conseguido" : "Añadir ahorro"}
          </Button>
          {onHistory && (
            <IconButton
              icon={History}
              label={`Historial de ${goal.name}`}
              onClick={() => onHistory(goal)}
            />
          )}
        </div>
      </div>
    </article>
  );
}
export function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
