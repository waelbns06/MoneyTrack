import { StrictMode, useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Target,
  SlidersHorizontal,
  Settings as SettingsIcon,
  ShieldCheck,
  Check,
  FlaskConical,
  ChevronRight,
  Sprout,
  Moon,
  Sun,
} from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Simulator from "./pages/Simulator";
import Settings from "./pages/Settings";
import Modal from "./components/Modal";
import { Notice } from "./components/ui";
import { useMoneyTrack } from "./useMoneyTrack";
import { today } from "./domain";
import "./styles.css";
const nav = [
  ["Resumen", LayoutDashboard],
  ["Movimientos", ArrowLeftRight],
  ["Presupuestos", SlidersHorizontal],
  ["Objetivos", Target],
  ["Simulador", ChartNoAxesCombined],
];
const THEME_KEY = "moneytrack.theme";
function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function App() {
  const [theme, setTheme] = useState(readTheme);
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // The preference remains usable in this session when storage is disabled.
    }
  }, [theme]);
  const { data, commit, notice, toast, backup } = useMoneyTrack();
  const [page, setPage] = useState("Resumen"),
    [month, setMonth] = useState(today().slice(0, 7)),
    [modal, setModal] = useState(null);
  function navigate(next) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function remove(collection, item) {
    setModal({
      kind: "confirm",
      title: `Eliminar ${collection === "budgets" ? "presupuesto" : collection === "goals" ? "objetivo" : "movimiento"}`,
      description:
        collection === "goals"
          ? `Se eliminará «${item.name}» y su historial de aportaciones. El dinero reservado por esas aportaciones volverá a estar disponible.`
          : `Se eliminará «${item.name || item.category}» de tus datos. Exporta una copia si necesitas conservarlo.`,
      danger: true,
      label: "Eliminar",
      action: () =>
        commit(
          (d) => ({
            ...d,
            [collection]: d[collection].filter((x) => x.id !== item.id),
          }),
          "Elemento eliminado",
        ),
    });
  }
  const props = {
    data,
    commit,
    month,
    setMonth,
    open: setModal,
    remove,
    navigate,
    backup,
  };
  return (
    <>
      <a className="skip-link" href="#content">
        Ir al contenido
      </a>
      <aside className="sidebar">
        <a
          href="#"
          className="brand"
          aria-label="MoneyTrack, ir al resumen"
          onClick={(e) => {
            e.preventDefault();
            navigate("Resumen");
          }}
        >
          <img src="/logo.png" alt="" width="2172" height="724" />
        </a>
        <span className="nav-caption">TU ESPACIO PERSONAL</span>
        <nav aria-label="Navegación principal">
          {nav.map(([label, Icon]) => (
            <button
              key={label}
              aria-current={page === label ? "page" : undefined}
              className={page === label ? "active" : ""}
              onClick={() => navigate(label)}
            >
              <Icon size={20} />
              <span>{label}</span>
              {page === label && <span className="nav-active-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-message">
            <Sprout size={24} />
            <strong>
              Hoy organizas.
              <br />
              Mañana disfrutas.
            </strong>
            <p>Un poco de claridad para todo lo que viene.</p>
          </div>
          <button
            className={`settings-link ${page === "Preferencias" ? "active" : ""}`}
            onClick={() => navigate("Preferencias")}
          >
            <SettingsIcon size={19} />
            <span>Datos y preferencias</span>
          </button>
          <div className="sidebar-user">
            <span className="avatar">
              {data.name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{data.name}</strong>
              <small>Mi espacio personal</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="app-shell">
        <header className="topbar">
          <a
            href="#"
            className="mobile-brand"
            aria-label="MoneyTrack, ir al resumen"
            onClick={(e) => {
              e.preventDefault();
              navigate("Resumen");
            }}
          >
            <img src="/logo.png" alt="" width="2172" height="724" />
          </a>
          <div className="breadcrumb">
            <span>Mi espacio</span>
            <ChevronRight size={14} />
            <strong>
              {page === "Preferencias" ? "Datos y preferencias" : page}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="local-badge">
              <ShieldCheck size={15} />
              Datos en tu navegador
            </span>
            <button
              type="button"
              className="theme-toggle"
              aria-label="Modo oscuro"
              aria-pressed={theme === "dark"}
              title={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
              <span>{theme === "dark" ? "Modo claro" : "Modo oscuro"}</span>
            </button>
            <button
              className="avatar"
              aria-label="Abrir preferencias"
              onClick={() => navigate("Preferencias")}
            >
              {data.name.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>
        <main id="content" tabIndex={-1}>
          {notice && <Notice>{notice}</Notice>}
          {page === "Resumen" ? (
            <Dashboard {...props} theme={theme} />
          ) : page === "Movimientos" ? (
            <Transactions {...props} />
          ) : page === "Presupuestos" ? (
            <Budgets {...props} />
          ) : page === "Objetivos" ? (
            <Goals {...props} />
          ) : page === "Simulador" ? (
            <Simulator theme={theme} />
          ) : (
            <Settings {...props} />
          )}
          <footer className="app-footer">
            <span>
              MoneyTrack <span className="footer-separator">/</span> Tu dinero,
              con un plan.
            </span>
            <span>V1 · Base funcional · Datos de ejemplo al empezar</span>
          </footer>
        </main>
      </div>
      {modal && (
        <Modal
          key={modal.kind + (modal.item?.id || "") + (modal.title || "")}
          modal={modal}
          close={() => setModal(null)}
          data={data}
          commit={commit}
          month={month}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
