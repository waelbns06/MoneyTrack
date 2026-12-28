import { Plus, PiggyBank, Target } from "lucide-react";
import { Heading, Button, GoalCard } from "../components/ui";
import { money, saved } from "../domain";
export default function Goals({ data, open, remove }) {
  const total = data.goals.reduce((a, g) => a + saved(g), 0),
    target = data.goals.reduce((a, g) => a + g.target, 0);
  return (
    <>
      <Heading
        eyebrow="DE IDEAS A REALIDAD"
        title="Tus objetivos de ahorro"
        description="Tu futuro empieza con lo que haces hoy."
      >
        <Button icon={Plus} onClick={() => open({ kind: "goal" })}>
          Nuevo objetivo
        </Button>
      </Heading>
      <div className="savings-banner">
        <div className="savings-icon">
          <PiggyBank size={38} strokeWidth={1.4} />
        </div>
        <div>
          <span>Ya has dado el primer paso</span>
          <h2>
            {money(total)} <small>ahorrados para tus metas</small>
          </h2>
          <p>
            Incluye tu ahorro inicial y las aportaciones que has registrado.
          </p>
        </div>
        <div className="savings-count">
          <strong>
            {data.goals.filter((g) => saved(g) < g.target).length}
          </strong>
          <span>metas en marcha</span>
        </div>
      </div>
      <div className="section-title">
        <h2>Lo que te mueve</h2>
        <span className="muted">Cada aportación te acerca</span>
      </div>
      <div className="goals-grid">
        {data.goals.map((g) => (
          <GoalCard
            key={g.id}
            goal={g}
            onContribute={(item) => open({ kind: "contribution", item })}
            onEdit={(item) =>
              open({
                kind: "goal",
                item,
                onDelete: () => remove("goals", item),
              })
            }
            onHistory={(item) => open({ kind: "history", item })}
          />
        ))}
        <button
          className="add-card goal-add"
          onClick={() => open({ kind: "goal" })}
        >
          <span>
            <Plus size={25} />
          </span>
          <strong>¿Cuál es tu próxima meta?</strong>
          <small>Un viaje, un coche, tu tranquilidad.</small>
        </button>
      </div>
    </>
  );
}
