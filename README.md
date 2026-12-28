# MoneyTrack · V1

Base funcional de la aplicación de finanzas personales para el TFG de DAW de Wael Benessalih Bilal, curso 2026–2027.

## Estado del proyecto

Frontend funcional del TFG, con diseño V1, logotipo aprobado y selector de modo claro/oscuro que recuerda la preferencia. Esta exportación contiene el código fuente actual, sin el historial del repositorio de alojamiento ni configuraciones específicas de ChatGPT Sites.

Consulta `SUBIR_A_GITHUB.md` para publicar este código en tu cuenta.

## Funciones implementadas

- **Resumen:** disponible mensual, ingresos, gastos, aportaciones, gráficos de evolución y distribución, movimientos recientes y siguiente meta.
- **Movimientos:** crear, editar, eliminar con confirmación, marcar gastos fijos, buscar, filtrar por categoría/tipo/mes y exportar CSV.
- **Presupuestos:** límites por categoría y mes, gasto calculado desde movimientos, margen y alertas de exceso, edición y eliminación.
- **Objetivos:** nombre, importe, ahorro inicial, fecha y tipo; cálculo de aportación mensual necesaria, progreso e historial de aportaciones.
- **Simulador educativo:** horizontes de 5, 10, 15, 20 y 30 años; tres tasas hipotéticas editables, gráfico y tabla anual. No consulta mercados, no recomienda activos y no ejecuta operaciones.
- **Datos y preferencias:** nombre, exportación JSON, restauración validada, reinicio vacío o con datos ficticios.
- Diseño adaptable a móvil/tableta/escritorio, navegación de teclado, etiquetas accesibles y diálogos nativos.

## Tecnologías y arquitectura

React, Vite, CSS y Chart.js; iconos Lucide. No se ha decidido ni implementado el backend definitivo. ASP.NET Core/.NET y Laravel siguen siendo candidatos, y MySQL está previsto. El asistente de IA y su proveedor siguen pendientes. No se presenta el simulador matemático como IA.

```text
src/
  main.jsx                 Navegación y estructura principal
  domain.js                Importes, fechas, validación y cálculos
  domain.test.js           Pruebas financieras y de importación
  useMoneyTrack.js         Persistencia, sincronización entre pestañas y copias
  styles.css               Identidad visual y adaptación por ancho
  components/
    ui.jsx                 Tarjetas, tablas, gráficos y controles
    Modal.jsx              Formularios y confirmaciones
  pages/
    Dashboard.jsx
    Transactions.jsx
    Budgets.jsx
    Goals.jsx
    Simulator.jsx
    Settings.jsx
public/logo.png            Logo aprobado original
scripts/verify-render.mjs  Comprobación de renderizado estático
```

## Ejecución

Node.js 22.12 o posterior, npm:

```sh
npm ci
npm run dev
npm test
node scripts/verify-render.mjs
npm run build
```

El resultado estático se genera en `dist/`. Este paquete permite ejecutar y compilar el proyecto de forma independiente. Subir el código a GitHub no publica automáticamente una web ni sincroniza el alojamiento actual.

## Reglas de los datos

Los importes se guardan como enteros en céntimos. El balance es ingresos menos gastos. El disponible del mes resta también sus aportaciones a objetivos. Estas aportaciones no se cuentan como gastos. El ahorro inicial de un objetivo representa dinero previamente acumulado y no se descuenta del mes actual. El disponible es mensual, no es el saldo histórico de una cuenta bancaria.

Una aportación debe ser positiva, no superar el disponible del mes ni lo que falta para completar el objetivo. Cambiar o eliminar un ingreso después puede dejar un disponible negativo; se muestra la cifra real. Eliminar un objetivo elimina sus aportaciones y libera esas reservas. Marcar un gasto como fijo no crea cargos recurrentes automáticamente.

El simulador convierte la rentabilidad anual efectiva a mensual, aplica intereses y añade la aportación al final de cada mes. No incorpora volatilidad, inflación, comisiones ni impuestos.

## Persistencia y compatibilidad

Esta reconstrucción usa la clave localStorage `moneytrack:v1.1`. No escribe en `moneytrack:v1` ni `mtv2`; así conserva las copias anteriores sin asumir un esquema que no se ha podido verificar. No hay migración automática desde V1 antigua o V2. Las copias JSON de esta versión se validan y admiten hasta 10.000 movimientos, 1.000 presupuestos y 100 objetivos.

Los datos residen en este navegador; no se sincronizan entre dispositivos. Los cambios se notifican entre pestañas del mismo origen. Las copias ilegibles no se sobrescriben automáticamente: se muestran ejemplos temporales y se bloquean las modificaciones hasta una restauración o un reinicio explícito. Se puede descargar el contenido original desde preferencias. Si localStorage rechaza una escritura, la app informa que el cambio solo vive en la sesión.

Los textos se renderizan mediante React, no como HTML arbitrario. La exportación CSV neutraliza prefijos de fórmulas. No se incluyen claves, credenciales ni datos bancarios en el código. Los datos iniciales son ficticios. El alojamiento privado no equivale a un backend de usuarios implementado por el proyecto.

## Validación y próximos pasos

Consulta `VALIDACION.md` para los resultados y límites de las comprobaciones. Pendiente: revisión visual e interactiva final, pruebas de usabilidad con usuarios, arquitectura backend, MySQL, autenticación de la aplicación y posterior integración de IA. La interfaz V1 ha recibido la valoración positiva de Wael. La aceptación académica y la arquitectura definitiva del backend siguen pendientes.
