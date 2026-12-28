import {
  Plus,
  SlidersHorizontal,
  Wallet,
  CheckCircle2,
  Pencil,
} from "lucide-react";
import {
  Heading,
  Button,
  Period,
  Stat,
  CategoryIcon,
  IconButton,
} from "../components/ui";
import { stats, money } from "../domain";
export default function Budgets({ data, month, setMonth, open, remove }) {
  const s = stats(data, month),
    budgets = data.budgets.filter((b) => b.month === month),
    limit = budgets.reduce((a, b) => a + b.limit, 0),
    covered = s.rows
      .filter(
        (t) =>
          t.type === "expense" &&
          budgets.some((b) => b.category === t.category),
      )
      .reduce((a, t) => a + t.amount, 0),
    remaining = limit - covered;
  return (
    <>
      <Heading
        eyebrow="DALE UN DESTINO A TU DINERO"
        title="Tus presupuestos"
        description="Pequeños límites para llegar más lejos."
      >
        <Period month={month} onChange={setMonth} />
        <Button icon={Plus} onClick={() => open({ kind: "budget" })}>
          Nuevo presupuesto
        </Button>
      </Heading>
      <div className="stats-grid three">
        <Stat
          label="Presupuesto total"
          value={money(limit)}
          icon={SlidersHorizontal}
          detail="Límites de las categorías de este mes"
        />
        <Stat
          label="Gastado en tus presupuestos"
          value={money(covered)}
          icon={Wallet}
          detail={`${money(s.expenses - covered)} en categorías sin presupuesto`}
        />
        <Stat
          label={remaining < 0 ? "Exceso total" : "Margen total"}
          value={money(Math.abs(remaining))}
          icon={CheckCircle2}
          accent="subtle"
          detail={
            remaining < 0
              ? "Revisa los límites o reduce los gastos"
              : "Lo que queda entre tus límites y gastos"
          }
        />
      </div>
      <div className="section-title">
        <h2>Un plan para cada categoría</h2>
        <span className="muted">{budgets.length} presupuestos activos</span>
      </div>
      <div className="budget-grid">
        {budgets.map((b) => {
          const spent = s.rows
              .filter((t) => t.type === "expense" && t.category === b.category)
              .reduce((a, t) => a + t.amount, 0),
            pct = (spent / b.limit) * 100;
          return (
            <article
              className={`budget-card ${pct > 100 ? "over" : pct >= 80 ? "near" : ""}`}
              key={b.id}
            >
              <div className="budget-top">
                <CategoryIcon category={b.category} />
                <IconButton
                  icon={Pencil}
                  label={`Editar presupuesto ${b.category}`}
                  onClick={() =>
                    open({
                      kind: "budget",
                      item: b,
                      onDelete: () => remove("budgets", b),
                    })
                  }
                />
              </div>
              <div className="budget-title">
                <h3>{b.category}</h3>
                <span
                  className={`status ${pct > 100 ? "red" : pct >= 80 ? "amber" : "green"}`}
                >
                  {pct > 100
                    ? "Límite superado"
                    : pct >= 80
                      ? "Cerca del límite"
                      : "Vas bien"}
                </span>
              </div>
              <div className="budget-value">
                <strong>{money(spent)}</strong>
                <span> de {money(b.limit)}</span>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-label={`Presupuesto ${b.category}`}
                aria-valuenow={Math.min(100, Math.round(pct))}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: Math.min(100, pct) + "%" }} />
              </div>
              <div className="budget-meta">
                <span>
                  {pct > 100
                    ? `${money(spent - b.limit)} por encima`
                    : `Te quedan ${money(b.limit - spent)}`}
                </span>
                <strong>{Math.round(pct)} %</strong>
              </div>
            </article>
          );
        })}
        <button className="add-card" onClick={() => open({ kind: "budget" })}>
          <span>
            <Plus size={25} />
          </span>
          <strong>Crea un nuevo presupuesto</strong>
          <small>Decide cuánto quieres gastar</small>
        </button>
      </div>
      <p className="page-footnote">
        Los presupuestos son independientes para cada mes. Los gastos se
        vinculan automáticamente por categoría.
      </p>
    </>
  );
}
