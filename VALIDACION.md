# Validación · reconstrucción V1 · 26 de diciembre de 2026

## Ejecutado en esta revisión

- 7 pruebas de dominio aprobadas: conversión exacta a céntimos; ahorro sin doble conteo; restricciones de aportaciones; interés compuesto; validación de copias; protección del CSV; fechas y cambios de año.
- 12 comprobaciones de renderizado estático: las seis pantallas con datos de ejemplo y vacíos, sin importes NaN ni valores undefined.
- Compilación de producción con Vite completada.

## Límite de verificación

El acceso del navegador a la vista local fue rechazado por la política del entorno. No se ha eludido el bloqueo. Por tanto, en esta revisión no se han verificado interacciones reales, capturas finales ni el aspecto en móvil. El renderizado estático y la compilación no sustituyen esas pruebas.

La revisión parcial realizada antes del reinicio del entorno correspondía a archivos que se perdieron y no certifica este código reconstruido.

## Recorrido pendiente de aceptación

1. Registrar un ingreso y un gasto; editar, buscar, filtrar, exportar CSV y recargar.
2. Crear un presupuesto del mes, superar su límite y comprobar el aviso.
3. Crear un objetivo y añadir una aportación: debe bajar el disponible sin cambiar los gastos.
4. Intentar una aportación superior al disponible o al objetivo: debe rechazarse.
5. Simular 500 € iniciales y 100 €/mes a cinco años con tasa 0 %: resultado 6.500 €.
6. Exportar una copia JSON, restaurarla y comprobar que conserva los datos.
7. Recorrer la web a 390, 768 y 1440 píxeles, usando también teclado y zoom al 200 %.

No se ha realizado un test de usabilidad con usuarios ni una auditoría de seguridad. No hay backend ni IA conectados.

## Ajustes de interfaz V1 — 27/12/2026
- Tema claro por defecto, selector de modo oscuro mediante teclado y persistencia de la preferencia al recargar. La clave financiera y la lógica de importes no han cambiado.
- Logotipo aprobado completo en la barra lateral y en la cabecera compacta. Vista de escritorio comprobada en Chrome (1363 px); vista estrecha comprobada con un iframe de 390 px (375 px útiles por la barra de desplazamiento).
- En los dos temas se comprobó el resumen y la navegación a movimientos, presupuestos, objetivos, simulador y preferencias en el ancho estrecho, sin desplazamiento horizontal de la página. La tabla de movimientos conserva su desplazamiento interno.
- Prueba con datos de ejemplo: ingresos 1200 €, gastos 750 €, disponible 450 €. Al añadir un gasto ficticio de 5 €, el saldo pasó a 445 € y el movimiento se conservó tras cambiar de tema y recargar.
- 7 pruebas de lógica, 12 pruebas de render estático y compilación de producción superadas. No se afirma conformidad integral WCAG ni prueba en un teléfono físico.
