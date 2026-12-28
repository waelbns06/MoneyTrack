import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";
import {
  Heading,
  Button,
  Period,
  Stat,
  TransactionTable,
  Empty,
} from "../components/ui";
import { stats, money, categories, csv } from "../domain";
import { download } from "../useMoneyTrack";
export default function Transactions({ data, month, setMonth, open, remove }) {
  const [q, setQ] = useState(""),
    [type, setType] = useState("all"),
    [cat, setCat] = useState("all");
  const s = stats(data, month);
  const rows = s.rows
    .filter(
      (t) =>
        (type === "all" || t.type === type) &&
        (cat === "all" || t.category === cat) &&
        `${t.name} ${t.category}`
          .toLocaleLowerCase("es")
          .includes(q.toLocaleLowerCase("es")),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <Heading
        eyebrow="EL DÍA A DÍA"
        title="Tus movimientos"
        description="Todo lo que entra y sale, bajo control."
      >
        <Button icon={Plus} onClick={() => open({ kind: "transaction" })}>
          Nuevo movimiento
        </Button>
      </Heading>
      <div className="stats-grid three">
        <Stat
          label="Ingresos del mes"
          value={money(s.income)}
          icon={TrendingUp}
        />
        <Stat
          label="Gastos del mes"
          value={money(s.expenses)}
          icon={TrendingDown}
        />
        <Stat
          label="Balance del mes"
          value={money(s.balance)}
          icon={Wallet}
          accent="subtle"
        />
      </div>
      <section className="panel movements-panel">
        <div className="list-toolbar">
          <div className="search">
            <Search size={18} />
            <input
              aria-label="Buscar movimientos"
              placeholder="Buscar un movimiento…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Period month={month} onChange={setMonth} />
          <Button
            icon={Download}
            variant="secondary"
            disabled={!rows.length}
            onClick={() =>
              download(
                `MoneyTrack_movimientos_${month}.csv`,
                csv(rows),
                "text/csv;charset=utf-8",
              )
            }
          >
            Exportar
          </Button>
        </div>
        <div className="filter-toolbar">
          <div className="filter-tabs">
            {[
              ["all", "Todos"],
              ["income", "Ingresos"],
              ["expense", "Gastos"],
            ].map(([value, label]) => (
              <button
                key={value}
                className={type === value ? "selected" : ""}
                onClick={() => setType(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            aria-label="Filtrar por categoría"
            value={cat}
            onChange={(e) => setCat(e.target.value)}
          >
            <option value="all">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        {rows.length ? (
          <TransactionTable
            rows={rows}
            onEdit={(item) => open({ kind: "transaction", item })}
            onDelete={(item) => remove("transactions", item)}
          />
        ) : (
          <Empty
            title={
              s.rows.length
                ? "No hay coincidencias"
                : "Todavía no hay movimientos"
            }
            text={
              s.rows.length
                ? "Prueba otra búsqueda o cambia los filtros."
                : "Registra tu primer ingreso o gasto de este mes."
            }
          />
        )}
        <div className="list-footer">
          {rows.length} {rows.length === 1 ? "movimiento" : "movimientos"}
          <span>Importes en euros</span>
        </div>
      </section>
    </>
  );
}
