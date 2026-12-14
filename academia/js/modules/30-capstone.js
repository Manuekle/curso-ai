(window.COURSE = window.COURSE || []).push({
id: 'capstone', part: '6 · Producción', title: 'Proyecto final y plan de 8 semanas', min: 20, level: 'Integración',
html: String.raw`
<p class="lead">Todo lo aprendido, en práctica real. Un plan semanal, un proyecto integrador y una rúbrica para evaluar.</p>

<h2>Plan de 8 semanas (≈3 h/semana)</h2>
<table>
<tr><th>Semana</th><th>Módulos</th><th>Entregable</th></tr>
<tr><td>1</td><td>01 – 04</td><td>Diagnóstico, medición de contexto/costo y primera llamada a la API con salida estructurada. Glosario dominado.</td></tr>
<tr><td>2</td><td>05 – 09</td><td>3 prompts reescritos, biblioteca personal de recetas, un spec completo y higiene de contexto.</td></tr>
<tr><td>3</td><td>10 – 12</td><td>Repo configurado con Claude Code (permisos, comando, subagente, hook) y comparativa con Codex/OpenCode.</td></tr>
<tr><td>4</td><td>13 – 15</td><td>team-ai-kit del equipo (AGENTS.md + skills + subagentes + hooks) y playbooks de flujo de trabajo.</td></tr>
<tr><td>5</td><td>16 – 17</td><td>Agente mínimo propio con tool use y servidor MCP de solo lectura.</td></tr>
<tr><td>6</td><td>18 – 19</td><td>RAG sobre la documentación del equipo con evaluación de recall@k; indexación de código.</td></tr>
<tr><td>7</td><td>20 – 25</td><td>Workflow vs. agente, pipeline de feature, mini agente de código, multiagente y dos ejercicios de ingeniería inversa.</td></tr>
<tr><td>8</td><td>26 – 30</td><td>Integración con un sistema real, tablero de costos, suite de evals, red team interno y presentación del proyecto final.</td></tr>
</table>

<h2>Proyecto final: "Asistente de ingeniería del equipo"</h2>
<p>Construye, por equipos de 2–3 personas, un sistema que mejore un flujo real de desarrollo de tu empresa. Debe incluir <b>al menos 5</b> de los siguientes componentes:</p>
<ul>
  <li><b>AGENTS.md</b> y skills específicas del dominio de tu empresa.</li>
  <li><b>Servidor MCP</b> propio conectado a un sistema real (tickets, docs, BD de staging).</li>
  <li><b>RAG</b> sobre documentación interna con permisos y citas.</li>
  <li><b>Subagentes</b> (explorador, implementador, revisor) y un flujo spec → plan → PR.</li>
  <li><b>Automatización en CI</b> (revisión de PR o triage) con permisos mínimos.</li>
  <li><b>Suite de evals</b> con ≥30 casos y comparación de dos configuraciones.</li>
  <li><b>Guardrails</b>: aislamiento, hooks, lista blanca, límites de costo.</li>
  <li><b>Observabilidad</b>: trazas y costo por tarea.</li>
</ul>

<h3>Ideas de proyecto</h3>
<div class="grid2">
  <div class="card"><h4>Onboarding inteligente</h4><p>Agente que responde preguntas del repo y de la documentación interna con citas, y propone una ruta de aprendizaje a nuevos ingresos.</p></div>
  <div class="card"><h4>Triage de issues → PR</h4><p>Clasifica, reproduce con un test y propone un PR para bugs sencillos; humano aprueba.</p></div>
  <div class="card"><h4>Revisor de PR especializado</h4><p>Revisión de seguridad y convenciones del equipo con evals y tasa de falsos positivos medida.</p></div>
  <div class="card"><h4>Modernizador de legacy</h4><p>Mapa del sistema, tests de caracterización y migración por fases de un módulo heredado.</p></div>
</div>

<h2>Rúbrica (100 puntos)</h2>
<table>
<tr><th>Criterio</th><th>Pts</th><th>Excelente</th></tr>
<tr><td>Problema real y métrica base</td><td>15</td><td>Flujo concreto, línea base medida antes de automatizar.</td></tr>
<tr><td>Diseño (simple primero)</td><td>15</td><td>Justifica workflow/agente/multi-agente con datos.</td></tr>
<tr><td>Calidad del contexto y herramientas</td><td>15</td><td>AGENTS.md conciso, tools bien descritas, contexto limpio.</td></tr>
<tr><td>Evals</td><td>20</td><td>Suite reproducible, comparación, casos de fallo incorporados.</td></tr>
<tr><td>Seguridad y guardrails</td><td>20</td><td>Mínimo privilegio, aislamiento, prueba de inyección superada.</td></tr>
<tr><td>Observabilidad y costo</td><td>5</td><td>Trazas y costo por tarea visibles.</td></tr>
<tr><td>Documentación y demo</td><td>10</td><td>Otro equipo puede usarlo en 30 minutos.</td></tr>
</table>

<h2>Checklist de "listo para el equipo"</h2>
<ul>
  <li>☐ Reglas en AGENTS.md (≤ ~100 líneas útiles) y enlazadas desde CLAUDE.md.</li>
  <li>☐ Comandos de verificación documentados y funcionando.</li>
  <li>☐ Permisos allow/deny configurados; secretos fuera del alcance.</li>
  <li>☐ Skills/comandos con dueño y caso de prueba.</li>
  <li>☐ MCP solo de fuentes aprobadas y con versión fijada.</li>
  <li>☐ Evals corriendo en CI al cambiar prompts/skills/modelo.</li>
  <li>☐ Política de datos conocida por todos.</li>
  <li>☐ Revisión humana obligatoria antes de merge.</li>
</ul>

<h2>Después del curso</h2>
<ul>
  <li>Revisa documentación oficial de tus herramientas cada mes: las capacidades cambian rápido.</li>
  <li>Haz una retrospectiva trimestral: qué tareas se automatizaron, qué falló, qué actualizar en el kit.</li>
  <li>Comparte casos y prompts en el canal del equipo; el conocimiento compartido compone.</li>
  <li>Repite los evals al probar un modelo o herramienta nueva antes de migrar.</li>
</ul>

<div class="callout tip"><b class="t">Recuerda</b><p>La ventaja no está en la herramienta de moda sino en tu <b>sistema</b>: buen contexto, verificación automática, evals, seguridad y un equipo que sabe especificar y revisar. Eso es lo que no caduca.</p></div>
`,
quiz: [
  {q:'¿Qué se debe medir antes de automatizar un flujo?', o:['Nada','Una línea base de cómo se hace hoy (tiempo, calidad, costo)','El color del dashboard','El número de skills'], a:1, w:'Sin línea base no puedes demostrar mejora.'},
  {q:'La ventaja duradera de un equipo con IA está en:', o:['La herramienta de moda','Su sistema: contexto, verificación, evals, seguridad y criterio humano','Pagar el plan más caro','Usar más agentes'], a:1, w:'Las herramientas cambian; el sistema y las prácticas perduran.'}
]
});
