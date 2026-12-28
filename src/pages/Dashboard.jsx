import { useMemo } from "react";
import {
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Sparkles,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  Heading,
  Button,
  Period,
  Stat,
  Panel,
  ChartView,
  TransactionTable,
  GoalCard,
  colors,
  Empty,
} from "../components/ui";
import { stats, money, shortMoney, expenseCategories, saved } from "../domain";
export default function Dashboard({ data, month, setMonth, open, navigate, theme = "light" }) {
  const dark = theme === "dark";
  const s = useMemo(() => stats(data, month), [data, month]);
  const expenses = expenseCategories
    .map((c) => ({
      name: c,
      value: s.rows
        .filter((t) => t.type === "expense" && t.category === c)
        .reduce((a, t) => a + t.amount, 0),
    }))
    .filter((c) => c.value);
  const line = useMemo(() => {
    const days = new Date(
      Number(month.slice(0, 4)),
      Number(month.slice(5, 7)),
      0,
    ).getDate();
    const labels = Array.from({ length: days }, (_, i) => i + 1);
    let a = 0,
      b = 0;
    const incomes = [],
      costs = [];
    for (const d of labels) {
      a += s.rows
        .filter((t) => t.type === "income" && Number(t.date.slice(8)) === d)
        .reduce((n, t) => n + t.amount, 0);
      b += s.rows
        .filter((t) => t.type === "expense" && Number(t.date.slice(8)) === d)
        .reduce((n, t) => n + t.amount, 0);
      incomes.push(a / 100);
      costs.push(b / 100);
    }
    return {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Ingresos",
            data: incomes,
            borderColor: "#1aaf80",
            backgroundColor: "rgba(26,175,128,.07)",
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 2.5,
          },
          {
            label: "Gastos",
            data: costs,
            borderColor: "#718fb8",
            backgroundColor: "transparent",
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: "index" },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) =>
                `${c.dataset.label}: ${money(Math.round(c.parsed.y * 100))}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              maxTicksLimit: 7,
              color: dark ? "#afc0d3" : "#718096",
              callback: function (v) {
                return this.getLabelForValue(v);
              },
            },
          },
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: dark ? "#334357" : "#edf1f5" },
            ticks: { color: dark ? "#afc0d3" : "#718096", maxTicksLimit: 5, callback: (v) => v + " €" },
          },
        },
      },
    };
  }, [s, month, dark]);
  const donut = {
    type: "doughnut",
    data: {
      labels: expenses.map((e) => e.name),
      datasets: [
        {
          data: expenses.map((e) => e.value / 100),
          backgroundColor: expenses.map((e) => colors[e.name]),
          borderWidth: 4,
          borderColor: dark ? "#172437" : "#fff",
          borderRadius: 3,
          hoverOffset: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "78%",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (c) => `${c.label}: ${money(Math.round(c.parsed * 100))}`,
          },
        },
      },
    },
  };
  const topGoal = data.goals.find((g) => saved(g) < g.target) || data.goals[0];
  return (
    <>
      <Heading
        eyebrow="TU RESUMEN FINANCIERO"
        title={`Tu dinero, con un plan.`}
        description={`Hola, ${data.name}. Cada pequeño paso cuenta.`}
      >
        <Period month={month} onChange={setMonth} />
        <Button icon={Plus} onClick={() => open({ kind: "transaction" })}>
          Nuevo movimiento
        </Button>
      </Heading>
      <div className="stats-grid">
        <Stat
          label="Disponible este mes"
          value={money(s.available)}
          icon={Wallet}
          accent="featured"
          detail={
            s.reserved
              ? `${money(s.reserved)} reservados para tus metas`
              : "Después de tus gastos y aportaciones"
          }
        />
        <Stat
          label="Ingresos"
          value={money(s.income)}
          icon={TrendingUp}
          detail="Lo que ha entrado este mes"
        />
        <Stat
          label="Gastos"
          value={money(s.expenses)}
          icon={TrendingDown}
          detail="Fijos y variables, en un solo lugar"
        />
        <Stat
          label="Ahorro reservado"
          value={money(s.reserved)}
          icon={PiggyBank}
          detail="Aportaciones a objetivos este mes"
        />
      </div>
      <div className="dashboard-charts">
        <Panel
          title="Así va tu mes"
          subtitle="Ingresos y gastos acumulados"
          action={
            <div className="chart-key">
              <span>
                <i className="green" />
                Ingresos
              </span>
              <span>
                <i className="blue" />
                Gastos
              </span>
            </div>
          }
        >
          <ChartView
            config={line}
            label={`Ingresos ${money(s.income)} y gastos ${money(s.expenses)} acumulados en el mes`}
          />
          <div className="chart-footer">
            <span>Tu balance mensual</span>
            <strong className={s.balance >= 0 ? "positive" : "negative"}>
              {money(s.balance)}
            </strong>
            <small>antes de reservar ahorro</small>
          </div>
        </Panel>
        <Panel
          title="¿En qué estás gastando?"
          subtitle="Distribución por categoría"
        >
          {expenses.length ? (
            <div className="spending-body">
              <div className="donut-wrap">
                <ChartView
                  config={donut}
                  label={expenses
                    .map((e) => `${e.name} ${money(e.value)}`)
                    .join(", ")}
                />
                <div className="donut-center">
                  <small>Total gastos</small>
                  <strong>{money(s.expenses)}</strong>
                </div>
              </div>
              <div className="category-legend">
                {expenses
                  .slice()
                  .sort((a, b) => b.value - a.value)
                  .map((c) => (
                    <div key={c.name}>
                      <span>
                        <i style={{ background: colors[c.name] }} />
                        {c.name}
                      </span>
                      <strong>
                        {Math.round((c.value / s.expenses) * 100)} %
                      </strong>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <Empty
              title="Un mes por escribir"
              text="Tus gastos aparecerán aquí al registrarlos."
            />
          )}
        </Panel>
      </div>
      <div className="dashboard-bottom">
        <Panel
          title="Últimos movimientos"
          subtitle="El día a día de tus finanzas"
          action={
            <Button variant="text" onClick={() => navigate("Movimientos")}>
              Ver todos
            </Button>
          }
        >
          <TransactionTable
            rows={[...s.rows]
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 4)}
            compact
          />
        </Panel>
        <section className="next-goal">
          <div className="section-title">
            <h2>Tu próxima meta</h2>
            <Button variant="text" onClick={() => navigate("Objetivos")}>
              Ver objetivos
            </Button>
          </div>
          {topGoal ? (
            <GoalCard
              compact
              goal={topGoal}
              onContribute={(g) => open({ kind: "contribution", item: g })}
            />
          ) : (
            <Empty
              title="Ponle nombre a tu próximo paso"
              text="Crea un objetivo y empieza a ahorrar."
              action={
                <Button icon={Plus} onClick={() => open({ kind: "goal" })}>
                  Crear objetivo
                </Button>
              }
            />
          )}
        </section>
      </div>
      <div className="insight">
        <span className="insight-icon">
          <Sparkles size={20} />
        </span>
        <div>
          <strong>Un hábito pequeño. Un futuro más tranquilo.</strong>
          <p>
            Revisar tus gastos una vez a la semana te ayuda a decidir con más
            claridad.
          </p>
        </div>
        <span className="insight-label">A TU RITMO</span>
      </div>
    </>
  );
}
