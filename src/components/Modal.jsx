import { useEffect, useRef, useState } from "react";
import { X, Plus, Trash2, Check, AlertCircle } from "lucide-react";
import { Button, Field, IconButton, Empty } from "./ui";
import {
  categories,
  expenseCategories,
  cents,
  today,
  uid,
  money,
  saved,
  stats,
  contribute,
  dateLabel,
  validate,
} from "../domain";
export default function Modal({ modal, close, data, commit, month }) {
  const ref = useRef(null),
    [error, setError] = useState(""),
    [type, setType] = useState(modal.item?.type || "expense");
  const item = modal.item || {},
    kind = modal.kind;
  const title = {
    transaction: item.id ? "Editar movimiento" : "Nuevo movimiento",
    budget: item.id ? "Editar presupuesto" : "Nuevo presupuesto",
    goal: item.id ? "Editar objetivo" : "Nuevo objetivo",
    contribution: "Un paso más hacia tu meta",
    history: "Tu ahorro, paso a paso",
    confirm: modal.title,
  }[kind];
  useEffect(() => {
    ref.current.showModal();
    return () => {
      ref.current?.close();
    };
  }, []);
  function submit(e) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      if (kind === "transaction") {
        const t = {
          id: item.id || uid(),
          name: f.get("name").trim(),
          amount: cents(f.get("amount")),
          type,
          category: f.get("category"),
          date: f.get("date"),
          fixed: f.get("fixed") === "on",
        };
        commit(
          (d) => ({
            ...d,
            transactions: item.id
              ? d.transactions.map((x) => (x.id === item.id ? t : x))
              : [...d.transactions, t],
          }),
          "Movimiento guardado",
        );
      }
      if (kind === "budget") {
        const b = {
          id: item.id || uid(),
          category: f.get("category"),
          limit: cents(f.get("limit")),
          month: f.get("month"),
        };
        if (
          data.budgets.some(
            (x) =>
              x.id !== b.id && x.month === b.month && x.category === b.category,
          )
        )
          throw Error("Esta categoría ya tiene un presupuesto en ese mes.");
        commit(
          (d) => ({
            ...d,
            budgets: item.id
              ? d.budgets.map((x) => (x.id === b.id ? b : x))
              : [...d.budgets, b],
          }),
          "Presupuesto guardado",
        );
      }
      if (kind === "goal") {
        const g = {
          id: item.id || uid(),
          name: f.get("name").trim(),
          target: cents(f.get("target")),
          initial: cents(f.get("initial")),
          date: f.get("date"),
          kind: f.get("kind"),
          contributions: item.contributions || [],
        };
        if (saved(g) > g.target)
          throw Error("La cantidad ahorrada no puede superar el objetivo.");
        commit(
          (d) => ({
            ...d,
            goals: item.id
              ? d.goals.map((x) => (x.id === g.id ? g : x))
              : [...d.goals, g],
          }),
          "Objetivo guardado",
        );
      }
      if (kind === "contribution")
        commit(
          (d) => contribute(d, item.id, cents(f.get("amount")), f.get("date")),
          "Ahorro añadido a tu objetivo",
        );
      if (kind === "confirm") modal.action();
      close();
    } catch (err) {
      setError(err.message);
    }
  }
  const amountInput = (name, defaultValue, min = "0.01") => (
    <div className="money-input">
      <input
        name={name}
        type="text"
        inputMode="decimal"
        required
        defaultValue={
          defaultValue === undefined ? "" : (defaultValue / 100).toFixed(2)
        }
        placeholder="0,00"
        aria-label={name === "amount" ? "Importe en euros" : undefined}
      />
      <span>€</span>
    </div>
  );
  const deleteItem = () => {
    try {
      modal.onDelete();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal-body">
        <header>
          <div>
            <span className="eyebrow">MONEYTRACK</span>
            <h2 id="modal-title">{title}</h2>
          </div>
          <IconButton icon={X} label="Cerrar" onClick={close} />
        </header>
        {kind === "history" ? (
          <>
            <p className="muted">
              {item.name} · {money(saved(item))} ahorrados
            </p>
            <div className="history-row">
              <span>Ahorro inicial</span>
              <strong>{money(item.initial)}</strong>
            </div>
            {item.contributions.length ? (
              item.contributions
                .slice()
                .reverse()
                .map((c) => (
                  <div className="history-row" key={c.id}>
                    <span>
                      {dateLabel(c.date)} {c.date.slice(0, 4)}
                    </span>
                    <strong>+{money(c.amount)}</strong>
                  </div>
                ))
            ) : (
              <p className="muted">Las nuevas aportaciones aparecerán aquí.</p>
            )}
            <Button onClick={close}>Listo</Button>
          </>
        ) : (
          <form onSubmit={submit}>
            {kind === "transaction" && (
              <>
                <div className="segmented">
                  <button
                    type="button"
                    className={type === "expense" ? "active" : ""}
                    onClick={() => setType("expense")}
                  >
                    Gasto
                  </button>
                  <button
                    type="button"
                    className={type === "income" ? "active" : ""}
                    onClick={() => setType("income")}
                  >
                    Ingreso
                  </button>
                </div>
                <Field label="Concepto">
                  <input
                    autoFocus
                    name="name"
                    required
                    maxLength={100}
                    placeholder={
                      type === "income"
                        ? "Por ejemplo, nómina"
                        : "Por ejemplo, compra semanal"
                    }
                    defaultValue={item.name || ""}
                  />
                </Field>
                <div className="form-grid">
                  <Field label="Importe">
                    {amountInput("amount", item.amount)}
                  </Field>
                  <Field label="Fecha">
                    <input
                      type="date"
                      name="date"
                      required
                      min="1900-01-01"
                      max="2200-12-31"
                      defaultValue={item.date || today()}
                    />
                  </Field>
                </div>
                <Field label="Categoría">
                  <select
                    name="category"
                    defaultValue={
                      item.category ||
                      (type === "income" ? "Trabajo" : "Alimentación")
                    }
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                {type === "expense" && (
                  <label className="checkbox">
                    <input
                      name="fixed"
                      type="checkbox"
                      defaultChecked={item.fixed}
                    />{" "}
                    Es un gasto fijo <span>(registro manual)</span>
                  </label>
                )}
              </>
            )}
            {kind === "budget" && (
              <>
                <p className="muted">
                  Decide cuánto quieres gastar en una categoría este mes.
                </p>
                <Field label="Categoría">
                  <select
                    name="category"
                    defaultValue={item.category || "Alimentación"}
                  >
                    {expenseCategories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <div className="form-grid">
                  <Field label="Límite mensual">
                    {amountInput("limit", item.limit)}
                  </Field>
                  <Field label="Mes">
                    <input
                      type="month"
                      name="month"
                      required
                      min="1900-01"
                      max="2200-12"
                      defaultValue={item.month || month}
                    />
                  </Field>
                </div>
              </>
            )}
            {kind === "goal" && (
              <>
                <Field label="Nombre de tu objetivo">
                  <input
                    autoFocus
                    name="name"
                    required
                    maxLength={100}
                    placeholder="¿Qué quieres conseguir?"
                    defaultValue={item.name || ""}
                  />
                </Field>
                <div className="form-grid">
                  <Field label="Cantidad objetivo">
                    {amountInput("target", item.target)}
                  </Field>
                  <Field
                    label="Ahorro inicial"
                    hint="El ahorro que ya tenías antes de usar MoneyTrack."
                  >
                    {amountInput("initial", item.initial || 0, "0")}
                  </Field>
                </div>
                <div className="form-grid">
                  <Field label="Fecha objetivo">
                    <input
                      type="date"
                      required
                      name="date"
                      min="1900-01-01"
                      max="2200-12-31"
                      defaultValue={item.date || ""}
                    />
                  </Field>
                  <Field label="Tipo de objetivo">
                    <select name="kind" defaultValue={item.kind || "other"}>
                      <option value="car">Coche</option>
                      <option value="travel">Viaje</option>
                      <option value="home">Vivienda</option>
                      <option value="other">Personal</option>
                    </select>
                  </Field>
                </div>
              </>
            )}
            {kind === "contribution" && (
              <>
                <div className="contribution-summary">
                  <span>{item.name}</span>
                  <strong>
                    {money(Math.max(0, item.target - saved(item)))}
                  </strong>
                  <small>para completar tu objetivo</small>
                </div>
                <Field label="¿Cuánto quieres aportar?">
                  {amountInput("amount")}
                </Field>
                <Field label="Fecha de la aportación">
                  <input
                    type="date"
                    required
                    name="date"
                    min="1900-01-01"
                    max="2200-12-31"
                    defaultValue={today()}
                  />
                </Field>
                <p className="form-help">
                  Se reserva del dinero disponible del mes elegido. No cuenta
                  como gasto ni realiza una transferencia bancaria.
                </p>
              </>
            )}
            {kind === "confirm" && (
              <p className="confirm-text">{modal.description}</p>
            )}
            {error && (
              <div className="form-error" role="alert">
                <AlertCircle size={18} />
                {error}
              </div>
            )}
            <footer>
              {item.id && modal.onDelete && (
                <Button
                  type="button"
                  variant="danger-text"
                  icon={Trash2}
                  onClick={deleteItem}
                >
                  Eliminar
                </Button>
              )}
              <span className="spacer" />
              <Button type="button" variant="secondary" onClick={close}>
                Cancelar
              </Button>
              <Button
                type="submit"
                variant={kind === "confirm" && modal.danger ? "danger" : ""}
              >
                {kind === "confirm"
                  ? modal.label || "Confirmar"
                  : kind === "contribution"
                    ? "Añadir ahorro"
                    : item.id
                      ? "Guardar cambios"
                      : "Crear"}
              </Button>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  );
}
