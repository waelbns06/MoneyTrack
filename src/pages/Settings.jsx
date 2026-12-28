import { useState } from "react";
import { Download, Upload, Database, UserRound, RotateCcw } from "lucide-react";
import { Heading, Button, Panel, Field, Notice } from "../components/ui";
import { seed, validate } from "../domain";
export default function Settings({ data, commit, backup, open }) {
  const [error, setError] = useState("");
  async function importFile(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 5000000)
        throw Error("La copia supera el límite de 5 MB.");
      const next = validate(JSON.parse(await file.text()));
      open({
        kind: "confirm",
        title: "Restaurar tu copia",
        description: `Se sustituirán los datos de esta versión por ${next.transactions.length} movimientos, ${next.budgets.length} presupuestos y ${next.goals.length} objetivos. Descarga primero tu copia actual si quieres conservarla.`,
        label: "Restaurar copia",
        action: () => commit(next, "Copia restaurada", true),
      });
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <>
      <Heading
        eyebrow="TU ESPACIO"
        title="Datos y preferencias"
        description="Tu información, siempre en tus manos."
      />
      <div className="settings-grid">
        <Panel title="Cómo te llamamos" subtitle="Personaliza tu bienvenida.">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              try {
                const name = new FormData(e.currentTarget).get("name");
                commit((d) => ({ ...d, name }));
                setError("");
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            <Field label="Tu nombre">
              <input
                name="name"
                maxLength={40}
                required
                defaultValue={data.name}
              />
            </Field>
            <Button type="submit">Guardar nombre</Button>
          </form>
        </Panel>
        <Panel
          title="Tu copia de seguridad"
          subtitle="Guarda tus datos y recupéralos cuando quieras."
        >
          <p className="muted">
            Esta versión guarda la información en este navegador. Exporta una
            copia antes de cambiar de dispositivo o borrar los datos del
            navegador.
          </p>
          <div className="backup-actions">
            <Button icon={Download} onClick={backup}>
              Descargar JSON
            </Button>
            <label className="button secondary file-button">
              <Upload size={17} />
              <span>Importar copia</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={importFile}
              />
            </label>
          </div>
        </Panel>
        <Panel
          title="Una base para seguir creciendo"
          subtitle="Estado de la V1"
        >
          <p className="muted">
            Ya puedes registrar movimientos, crear presupuestos y objetivos, y
            simular escenarios. El backend, la base de datos MySQL y el
            asistente de IA están pendientes de desarrollo.
          </p>
          <div className="settings-facts">
            <span>Almacenamiento</span>
            <strong>Local, en este navegador</strong>
            <span>Conexión bancaria</span>
            <strong>No conectada</strong>
            <span>IA</span>
            <strong>Pendiente de integrar</strong>
          </div>
        </Panel>
        <Panel
          title="Empezar de nuevo"
          subtitle="Elige cómo quieres probar MoneyTrack."
        >
          <p className="muted">
            Estas opciones sustituyen los datos de esta V1. Los datos de
            versiones anteriores se conservan por separado.
          </p>
          <div className="reset-actions">
            <Button
              variant="secondary"
              icon={RotateCcw}
              onClick={() =>
                open({
                  kind: "confirm",
                  title: "Cargar datos de ejemplo",
                  description:
                    "Se sustituirán tus datos de esta versión por un ejemplo ficticio. Descarga una copia antes de continuar.",
                  label: "Cargar ejemplos",
                  danger: true,
                  action: () => commit(seed(), "Ejemplos cargados", true),
                })
              }
            >
              Cargar ejemplos
            </Button>
            <Button
              variant="danger-text"
              onClick={() =>
                open({
                  kind: "confirm",
                  title: "Empezar desde cero",
                  description:
                    "Se eliminarán los movimientos, presupuestos y objetivos de esta versión. Exporta una copia para poder recuperarlos.",
                  label: "Empezar desde cero",
                  danger: true,
                  action: () =>
                    commit(
                      {
                        version: 1,
                        name: data.name,
                        transactions: [],
                        budgets: [],
                        goals: [],
                      },
                      "Listo para empezar",
                      true,
                    ),
                })
              }
            >
              Empezar desde cero
            </Button>
          </div>
        </Panel>
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
    </>
  );
}
