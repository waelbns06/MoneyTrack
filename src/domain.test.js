import test from "node:test";
import assert from "node:assert/strict";
import {
  cents,
  stats,
  contribute,
  simulate,
  seed,
  validate,
  csv,
  monthsUntil,
  saved,
  validDate,
  shiftMonth,
} from "./domain.js";
const base = () => ({
  version: 1,
  name: "Prueba",
  transactions: [
    {
      id: "salary",
      name: "Ingreso",
      type: "income",
      amount: 120000,
      category: "Trabajo",
      date: "2026-12-01",
      fixed: false,
    },
    {
      id: "rent",
      name: "Alquiler",
      type: "expense",
      amount: 45000,
      category: "Vivienda",
      date: "2026-12-02",
      fixed: true,
    },
  ],
  budgets: [],
  goals: [
    {
      id: "goal",
      name: "Meta",
      kind: "car",
      target: 100000,
      initial: 10000,
      date: "2027-12-01",
      contributions: [],
    },
  ],
});
test("Los importes se convierten a céntimos sin errores de coma flotante", () => {
  assert.equal(cents("12,50"), 1250);
  assert.equal(cents("0.29"), 29);
  assert.equal(cents("0"), 0);
  for (const v of ["-2", "1.999", "1e3", "NaN", "", null, "100000000.01"])
    assert.throws(() => cents(v));
});
test("Reservar ahorro reduce el disponible sin duplicar gastos, y afecta solo a su mes", () => {
  const d = contribute(base(), "goal", 20000, "2026-12-03"),
    s = stats(d, "2026-12");
  assert.equal(s.expenses, 45000);
  assert.equal(s.balance, 75000);
  assert.equal(s.reserved, 20000);
  assert.equal(s.available, 55000);
  assert.equal(saved(d.goals[0]), 30000);
  assert.equal(stats(d, "2027-01").reserved, 0);
});
test("Las aportaciones respetan disponible, importe positivo y objetivo restante", () => {
  assert.throws(() => contribute(base(), "goal", 76000, "2026-12-04"));
  assert.throws(() => contribute(base(), "goal", 1, "2027-01-01"));
  assert.throws(() => contribute(base(), "goal", 0, "2026-12-04"));
  assert.throws(() => contribute(base(), "missing", 100, "2026-12-04"));
  const d = base();
  d.goals[0].target = 11000;
  assert.throws(() => contribute(d, "goal", 1001, "2026-12-04"));
  assert.equal(
    saved(contribute(d, "goal", 1000, "2026-12-04").goals[0]),
    11000,
  );
});
test("El simulador aplica tasa efectiva y aportación al final del mes", () => {
  assert.equal(simulate(50000, 10000, 5, 0).at(-1).total, 650000);
  assert.equal(simulate(10000, 0, 5, 10).at(-1).total, 16105);
  assert.equal(simulate(10000, 0, 5, -10).at(-1).total, 5905);
  assert.throws(() => simulate(0, 100, 6, 5));
  assert.throws(() => simulate(0, 100, 5, -100));
  assert.throws(() => simulate(0, 100, 5, 31));
});
test("Las copias rechazan fechas, IDs, límites, categorías y objetivos inválidos", () => {
  assert.deepEqual(validate(base()), base());
  const seedData = seed();
  assert.doesNotThrow(() => validate(seedData));
  assert.equal(
    stats(seedData, seedData.transactions[0].date.slice(0, 7)).expenses,
    75000,
  );
  const cases = [
    (d) => (d.transactions[0].amount = -1),
    (d) => (d.transactions[0].date = "2026-02-30"),
    (d) => (d.transactions[1].id = "salary"),
    (d) => (d.transactions[0].category = "inventada"),
    (d) => (d.goals[0].initial = 200000),
    (d) => (d.version = 2),
    (d) =>
      (d.budgets = [
        { id: "a", category: "Ocio", month: "2026-12", limit: 100 },
        { id: "b", category: "Ocio", month: "2026-12", limit: 200 },
      ]),
  ];
  for (const change of cases) {
    const d = base();
    change(d);
    assert.throws(() => validate(d));
  }
});
test("El CSV protege fórmulas y escapa comillas de texto", () => {
  const t = base().transactions[0];
  t.name = "=SUM(1;2)";
  assert.ok(csv([t]).includes('"\'=SUM(1;2)"'));
  t.name = 'Cena "especial"';
  assert.ok(csv([t]).includes('"Cena ""especial"""'));
});
test("Fechas y meses funcionan en cambios de año, bisiestos y objetivos vencidos", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2027-01", -1), "2026-12");
  assert.equal(validDate("2028-02-29"), true);
  assert.equal(validDate("2027-02-29"), false);
  assert.equal(monthsUntil("2026-12-25", "2026-12-26"), 0);
  assert.equal(monthsUntil("2027-01-26", "2026-12-26"), 1);
  assert.equal(monthsUntil("2027-01-27", "2026-12-26"), 2);
});
