import { useMemo, useState } from "react";
import {
  FlaskConical,
  Info,
  Play,
  TrendingUp,
  Coins,
  ChevronDown,
} from "lucide-react";
import {
  Heading,
  Button,
  Panel,
  ChartView,
  Field,
  Notice,
} from "../components/ui";
import { cents, money, shortMoney, simulate } from "../domain";
export default function Simulator({ theme = "light" }) {
  const dark = theme === "dark";
  const [years, setYears] = useState(10),
    [params, setParams] = useState({
      initial: 100000,
      monthly: 10000,
      years: 10,
      rates: [0, 4, 7],
    }),
    [error, setError] = useState(""),
    [dirty, setDirty] = useState(false);
  const series = useMemo(
    () =>
      params.rates.map((r) =>
        simulate(params.initial, params.monthly, params.years, r),
      ),
    [params],
  );
  const ends = series.map((s) => s.at(-1)),
    names = ["Escenario inferior", "Escenario central", "Escenario superior"];
  const chart = {
    type: "line",
    data: {
      labels: series[0].map((r) => r.year),
      datasets: [
        ...series.map((s, i) => ({
          label: names[i],
          data: s.map((r) => r.total / 100),
          borderColor: ["#9daec2", "#18a578", "#7d83c5"][i],
          backgroundColor: i === 1 ? "rgba(26,175,128,.07)" : "transparent",
          fill: i === 1,
          tension: 0.25,
          borderWidth: i === 1 ? 3 : 2,
          pointRadius: 0,
        })),
        {
          label: "Tu aportación",
          data: series[0].map((r) => r.paid / 100),
          borderColor: "#b9c1cd",
          borderDash: [5, 5],
          pointRadius: 0,
          borderWidth: 1.5,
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
            title: (items) => `Año ${items[0].label}`,
            label: (c) =>
              `${c.dataset.label}: ${money(Math.round(c.parsed.y * 100))}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          title: { display: true, text: "Años", color: dark ? "#afc0d3" : "#718096" },
          ticks: { maxTicksLimit: 7, color: dark ? "#afc0d3" : "#718096" },
          border: { display: false },
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: dark ? "#334357" : "#edf1f5" },
          ticks: {
            maxTicksLimit: 5,
            color: dark ? "#afc0d3" : "#718096",
            callback: (n) =>
              new Intl.NumberFormat("es-ES", { notation: "compact" }).format(
                n,
              ) + " €",
          },
        },
      },
    },
  };
  function run(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const next = {
        initial: cents(f.get("initial")),
        monthly: cents(f.get("monthly")),
        years,
        rates: ["low", "mid", "high"].map((n) => Number(f.get(n))),
      };
      if (next.rates.some((n, i) => i > 0 && n < next.rates[i - 1]))
        throw Error("Ordena los escenarios de menor a mayor rentabilidad.");
      next.rates.forEach((r) => simulate(next.initial, next.monthly, years, r));
      setParams(next);
      setDirty(false);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <Heading
        eyebrow="DALE TIEMPO A TU DINERO"
        title="Explora tu futuro"
        description="Descubre cómo influyen el tiempo, las aportaciones y la rentabilidad."
      >
        <span className="educational-tag">
          <FlaskConical size={16} /> Simulación educativa
        </span>
      </Heading>
      <div className="simulator-layout">
        <section className="panel simulator-form">
          <div className="panel-heading">
            <div>
              <h2>Tu punto de partida</h2>
              <p>Haz la simulación a tu medida.</p>
            </div>
          </div>
          <form onSubmit={run} onChange={() => setDirty(true)}>
            <Field label="Capital inicial">
              <div className="money-input">
                <input
                  name="initial"
                  inputMode="decimal"
                  required
                  defaultValue="1000"
                />
                <span>€</span>
              </div>
            </Field>
            <Field label="Aportación mensual">
              <div className="money-input">
                <input
                  name="monthly"
                  inputMode="decimal"
                  required
                  defaultValue="100"
                />
                <span>€/mes</span>
              </div>
            </Field>
            <fieldset className="horizon">
              <legend>Horizonte de inversión</legend>
              <div>
                {[5, 10, 15, 20, 30].map((n) => (
                  <button
                    type="button"
                    className={years === n ? "selected" : ""}
                    key={n}
                    aria-pressed={years === n}
                    onClick={() => {
                      setYears(n);
                      setDirty(true);
                    }}
                  >
                    {n}
                    <small>años</small>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="rate-header">Rentabilidad anual supuesta</div>
            <div className="rate-inputs">
              {[
                ["low", "Inferior", 0],
                ["mid", "Central", 4],
                ["high", "Superior", 7],
              ].map(([name, label, value]) => (
                <Field key={name} label={label}>
                  <div className="money-input">
                    <input
                      type="number"
                      step="0.1"
                      min="-99.9"
                      max="30"
                      name={name}
                      required
                      defaultValue={value}
                    />
                    <span>%</span>
                  </div>
                </Field>
              ))}
            </div>
            <p className="form-help">
              Son valores hipotéticos editables, no previsiones del mercado.
            </p>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <Button icon={Play} type="submit">
              Calcular escenarios
            </Button>
            {dirty && (
              <p className="pending-note">
                Tienes cambios pendientes de calcular.
              </p>
            )}
          </form>
        </section>
        <div className="simulation-result">
          <div className="scenario-grid">
            {ends.map((row, i) => (
              <div className={`scenario ${i === 1 ? "central" : ""}`} key={i}>
                <span>{names[i]}</span>
                <strong>{money(row.total)}</strong>
                <small>
                  {params.rates[i]} % anual · {params.years} años
                </small>
              </div>
            ))}
          </div>
          <Panel
            title="El tiempo también cuenta"
            subtitle={`Evolución estimada durante ${params.years} años`}
          >
            <div className="chart-key simulation-key">
              {names.map((n, i) => (
                <span key={n}>
                  <i
                    style={{ background: ["#9daec2", "#18a578", "#7d83c5"][i] }}
                  />
                  {n.replace("Escenario ", "")}
                </span>
              ))}
            </div>
            <ChartView
              className="simulation-chart"
              config={chart}
              label={`Escenario central: ${money(ends[1].total)} al final de ${params.years} años, de los que ${money(ends[1].paid)} son aportaciones.`}
            />
            <div className="simulation-totals">
              <div>
                <span>Dinero aportado por ti</span>
                <strong>{money(ends[1].paid)}</strong>
              </div>
              <div>
                <span>Diferencia en el escenario central</span>
                <strong
                  className={
                    ends[1].total >= ends[1].paid ? "positive" : "negative"
                  }
                >
                  {money(ends[1].total - ends[1].paid)}
                </strong>
              </div>
            </div>
          </Panel>
        </div>
      </div>
      <div className="simulation-disclaimer">
        <Info size={20} />
        <p>
          <strong>Una herramienta para aprender, no una promesa.</strong> Esta
          simulación usa rentabilidades constantes. Las inversiones pueden
          perder valor. No incluye inflación, comisiones ni impuestos, no
          recomienda productos y no ejecuta operaciones.
        </p>
      </div>
      <details className="panel simulation-details">
        <summary>
          Ver cálculo y evolución anual <ChevronDown size={18} />
        </summary>
        <p>
          Se convierte la rentabilidad anual efectiva en mensual: (1 + r)
          <sup>1/12</sup> − 1. Cada mes se aplica al saldo anterior y se añade
          la aportación al final del mes. El redondeo a céntimos solo afecta a
          la presentación.
        </p>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Año</th>
                <th>Aportado</th>
                {names.map((n) => (
                  <th key={n}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {series[0].map((r, index) => (
                <tr key={r.year}>
                  <td>{r.year}</td>
                  <td>{money(r.paid)}</td>
                  {series.map((s, i) => (
                    <td key={i}>{money(s[index].total)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
