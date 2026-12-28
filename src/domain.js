export const STORAGE_KEY = "moneytrack:v1.1";
export const categories = [
  "Trabajo",
  "Vivienda",
  "Alimentación",
  "Transporte",
  "Ocio",
  "Salud",
  "Compras",
  "Otros",
];
export const expenseCategories = categories.filter((c) => c !== "Trabajo");
export const uid = () => crypto.randomUUID();
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export const money = (n) =>
  new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(
    n / 100,
  );
export const shortMoney = (n) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n / 100);
export const dateLabel = (s) =>
  new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" }).format(
    new Date(s + "T12:00:00"),
  );
export const monthLabel = (s) =>
  new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" }).format(
    new Date(s + "-01T12:00:00"),
  );
export function cents(v) {
  const s = String(v).trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(s))
    throw Error("Introduce un importe válido con un máximo de dos decimales.");
  const n = Math.round(Number(s) * 100);
  if (!Number.isSafeInteger(n) || n > 10000000000)
    throw Error("El importe es demasiado grande.");
  return n;
}
export function validDate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T12:00:00Z");
  return (
    !isNaN(d) &&
    d.toISOString().slice(0, 10) === s &&
    s >= "1900-01-01" &&
    s <= "2200-12-31"
  );
}
export function shiftMonth(month, delta) {
  const d = new Date(month + "-01T12:00:00");
  d.setMonth(d.getMonth() + delta);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
export function monthsUntil(date, from = today()) {
  const a = new Date(from + "T12:00:00"),
    b = new Date(date + "T12:00:00");
  if (b <= a) return 0;
  return Math.max(
    1,
    (b.getFullYear() - a.getFullYear()) * 12 +
      b.getMonth() -
      a.getMonth() +
      (b.getDate() > a.getDate() ? 1 : 0),
  );
}
export const saved = (goal) =>
  goal.initial + goal.contributions.reduce((s, c) => s + c.amount, 0);
export function stats(data, month) {
  const rows = data.transactions.filter((t) => t.date.startsWith(month));
  const income = rows
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0),
    expenses = rows
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
  const reserved = data.goals
    .flatMap((g) => g.contributions)
    .filter((c) => c.date.startsWith(month))
    .reduce((s, c) => s + c.amount, 0);
  return {
    rows,
    income,
    expenses,
    balance: income - expenses,
    reserved,
    available: income - expenses - reserved,
  };
}
export function contribute(data, goalId, amount, date) {
  const goal = data.goals.find((g) => g.id === goalId);
  if (!goal) throw Error("El objetivo ya no existe.");
  if (!Number.isSafeInteger(amount) || amount <= 0)
    throw Error("La aportación debe ser mayor que cero.");
  if (!validDate(date)) throw Error("Revisa la fecha.");
  if (amount > goal.target - saved(goal))
    throw Error(
      "La aportación supera lo que falta para completar el objetivo.",
    );
  if (amount > stats(data, date.slice(0, 7)).available)
    throw Error("No tienes suficiente dinero disponible en ese mes.");
  return validate({
    ...data,
    goals: data.goals.map((g) =>
      g.id === goalId
        ? {
            ...g,
            contributions: [...g.contributions, { id: uid(), amount, date }],
          }
        : g,
    ),
  });
}
export function simulate(initial, monthly, years, rate) {
  if (
    !Number.isFinite(rate) ||
    rate <= -100 ||
    rate > 30 ||
    !Number.isSafeInteger(initial) ||
    initial < 0 ||
    !Number.isSafeInteger(monthly) ||
    monthly < 0 ||
    initial > 10000000000 ||
    monthly > 10000000000 ||
    ![5, 10, 15, 20, 30].includes(years)
  )
    throw Error(
      "Revisa los importes, el plazo y la rentabilidad (mayor de −100 % y hasta 30 %).",
    );
  const r = (1 + rate / 100) ** (1 / 12) - 1;
  let balance = initial;
  const rows = [{ year: 0, total: initial, paid: initial }];
  for (let m = 1; m <= years * 12; m++) {
    balance = balance * (1 + r) + monthly;
    if (m % 12 === 0)
      rows.push({
        year: m / 12,
        total: Math.round(balance),
        paid: initial + monthly * m,
      });
  }
  return rows;
}
export function seed() {
  const date = today(),
    m = date.slice(0, 7),
    day = Number(date.slice(8));
  const at = (n) => `${m}-${String(Math.min(n, day)).padStart(2, "0")}`;
  return {
    version: 1,
    name: "Wael",
    transactions: [
      ["Nómina", "income", 120000, "Trabajo", 1],
      ["Alquiler", "expense", 45000, "Vivienda", 2],
      ["Compra semanal", "expense", 12850, "Alimentación", 8],
      ["Abono transporte", "expense", 3000, "Transporte", 9],
      ["Cena con amigos", "expense", 4200, "Ocio", 14],
      ["Supermercado", "expense", 7150, "Alimentación", 20],
      ["Cine", "expense", 2800, "Ocio", 22],
    ].map(([name, type, amount, category, d]) => ({
      id: uid(),
      name,
      type,
      amount,
      category,
      date: at(d),
      fixed: category === "Vivienda",
    })),
    budgets: [
      ["Alimentación", 25000],
      ["Vivienda", 45000],
      ["Transporte", 5000],
      ["Ocio", 6000],
      ["Compras", 14000],
    ].map(([category, limit]) => ({ id: uid(), category, limit, month: m })),
    goals: [
      {
        id: uid(),
        name: "Mi próximo coche",
        target: 600000,
        initial: 180000,
        date: `${Number(m.slice(0, 4)) + 2}-06-01`,
        kind: "car",
        contributions: [],
      },
      {
        id: uid(),
        name: "Viaje de verano",
        target: 90000,
        initial: 45000,
        date: `${Number(m.slice(0, 4)) + 1}-07-01`,
        kind: "travel",
        contributions: [],
      },
      {
        id: uid(),
        name: "Mi primera casa",
        target: 2000000,
        initial: 300000,
        date: `${Number(m.slice(0, 4)) + 5}-01-01`,
        kind: "home",
        contributions: [],
      },
    ],
  };
}
export function validate(data) {
  const fail = () => {
    throw Error(
      "La copia contiene datos inválidos o pertenece a otro formato.",
    );
  };
  const text = (x, max = 100) => {
    if (typeof x !== "string" || !x.trim() || x.length > max) fail();
    return x.trim();
  };
  const amount = (x, positive = false) => {
    if (!Number.isSafeInteger(x) || x < (positive ? 1 : 0) || x > 10000000000)
      fail();
    return x;
  };
  const date = (x) => {
    if (!validDate(x)) fail();
    return x;
  };
  const cat = (x) => {
    if (!categories.includes(x)) fail();
    return x;
  };
  const ids = new Set();
  const id = (x) => {
    text(x, 100);
    if (ids.has(x)) fail();
    ids.add(x);
    return x;
  };
  if (
    !data ||
    data.version !== 1 ||
    !Array.isArray(data.transactions) ||
    data.transactions.length > 10000 ||
    !Array.isArray(data.budgets) ||
    data.budgets.length > 1000 ||
    !Array.isArray(data.goals) ||
    data.goals.length > 100
  )
    fail();
  const transactions = data.transactions.map((t) => {
    if (!t || !["income", "expense"].includes(t.type)) fail();
    return {
      id: id(t.id),
      name: text(t.name),
      type: t.type,
      amount: amount(t.amount, true),
      category: cat(t.category),
      date: date(t.date),
      fixed: !!t.fixed,
    };
  });
  const budgetKeys = new Set();
  const budgets = data.budgets.map((b) => {
    if (!b || !/^\d{4}-\d{2}$/.test(b.month) || !validDate(b.month + "-01"))
      fail();
    const key = b.month + b.category;
    if (budgetKeys.has(key) || b.category === "Trabajo") fail();
    budgetKeys.add(key);
    return {
      id: id(b.id),
      category: cat(b.category),
      limit: amount(b.limit, true),
      month: b.month,
    };
  });
  const goals = data.goals.map((g) => {
    if (
      !g ||
      !["car", "travel", "home", "other"].includes(g.kind) ||
      !Array.isArray(g.contributions) ||
      g.contributions.length > 10000
    )
      fail();
    const goal = {
      id: id(g.id),
      name: text(g.name),
      target: amount(g.target, true),
      initial: amount(g.initial),
      date: date(g.date),
      kind: g.kind,
      contributions: g.contributions.map((c) => ({
        id: id(c.id),
        date: date(c.date),
        amount: amount(c.amount, true),
      })),
    };
    if (saved(goal) > goal.target) fail();
    return goal;
  });
  return {
    version: 1,
    name: text(data.name || "Wael", 40),
    transactions,
    budgets,
    goals,
  };
}
export function csv(rows) {
  const safe = (v) =>
    '"' +
    String(v)
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    "\ufeff" +
    [
      ["Fecha", "Concepto", "Tipo", "Categoría", "Importe EUR"],
      ...rows.map((t) => [
        t.date,
        t.name,
        t.type === "income" ? "Ingreso" : "Gasto",
        t.category,
        (t.type === "expense" ? "-" : "") +
          (t.amount / 100).toFixed(2).replace(".", ","),
      ]),
    ]
      .map((r) => r.map(safe).join(";"))
      .join("\r\n")
  );
}
