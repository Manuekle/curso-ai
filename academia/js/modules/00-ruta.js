(window.COURSE = window.COURSE || []).push({
id: 'ruta', part: 'Inicio', title: 'Bienvenida y ruta de aprendizaje', min: 10, level: 'Introducción',
html: String.raw`
<div class="hero">
  <p class="lead" style="margin:0">De cero a construir tus propios agentes de desarrollo. Un curso práctico para el equipo de ingeniería: conceptos, prompting, herramientas (Claude Code, Codex, OpenCode), skills, MCP, RAG, agentes, ingeniería inversa, evals y seguridad.</p>
</div>

<h2>Qué vas a lograr</h2>
<ul>
  <li>Entender <b>cómo funciona un LLM</b> lo suficiente para predecir cuándo falla y por qué.</li>
  <li>Escribir prompts y contexto que den resultados <b>repetibles</b>, no suerte.</li>
  <li>Trabajar a diario con un <b>agente de código</b> configurado con reglas, skills, hooks y MCP.</li>
  <li>Construir un <b>servidor MCP</b>, un <b>pipeline RAG</b> y un <b>agente propio</b>.</li>
  <li>Hacer <b>ingeniería inversa</b>: ver qué pasa dentro de un agente y entender código legacy con ayuda de IA.</li>
  <li>Medir con <b>evals</b>, controlar costo y operar con <b>seguridad</b>.</li>
</ul>

<h2>Mapa del curso</h2>
<table>
<tr><th>Parte</th><th>Módulos</th><th>Resultado</th></tr>
<tr><td><b>1 · Fundamentos</b></td><td>01 – 04</td><td>Vocabulario, modelo mental correcto y primera llamada a un LLM por API.</td></tr>
<tr><td><b>2 · Prompting y contexto</b></td><td>05 – 09</td><td>Prompts, recetas de desarrollo, specs para agentes y gestión de la ventana.</td></tr>
<tr><td><b>3 · Herramientas de desarrollo</b></td><td>10 – 15</td><td>Claude Code, Codex y OpenCode configurados; skills, subagentes, hooks y flujos de equipo.</td></tr>
<tr><td><b>4 · Tool use, MCP y RAG</b></td><td>16 – 19</td><td>Conectar modelos a datos y sistemas; RAG básico y avanzado (incluido sobre código).</td></tr>
<tr><td><b>5 · Agentes</b></td><td>20 – 25</td><td>Diseñar y construir agentes, multiagentes, ingeniería inversa de agentes y de código legacy.</td></tr>
<tr><td><b>6 · Producción</b></td><td>26 – 30</td><td>Integraciones, costos, evals, seguridad, gobernanza y proyecto final.</td></tr>
<tr><td><b>Referencia</b></td><td>31</td><td>Chuletas de comandos, plantillas y checklists para tener a mano.</td></tr>
</table>

<h2>Rutas por perfil</h2>
<div class="grid2">
  <div class="card"><h4>Dev nuevo con IA</h4><p>01 → 02 → 05 → 06 → 10 → 11 → 13 → 15 → 29. Empiezas a ser productivo en la primera semana.</p></div>
  <div class="card"><h4>Dev que ya usa agentes</h4><p>07 → 08 → 09 → 13 → 14 → 17 → 21 → 28. Subes de “chatear con la IA” a un sistema configurado y medible.</p></div>
  <div class="card"><h4>Tech lead / arquitecto</h4><p>15 → 17 → 20 → 21 → 26 → 27 → 28 → 29 → 30. Foco en diseño, costos, evals y gobernanza.</p></div>
  <div class="card"><h4>Quien construye agentes y plataformas</h4><p>03 → 16 → 17 → 18 → 19 → 22 → 23 → 24 → 28. De la API al agente propio con trazas y evals.</p></div>
</div>

<h2>Cómo usar la plataforma</h2>
<ul>
  <li>Cada módulo termina con una <b>autoevaluación</b>; tu progreso se guarda en el navegador.</li>
  <li>Los recuadros verdes <b>Laboratorio</b> son ejercicios obligatorios: aprender solo leyendo no funciona.</li>
  <li>Usa el buscador de la izquierda: busca en todo el contenido.</li>
  <li>Ruta sugerida: <b>8 semanas</b>, ~3 h/semana (ver módulo 30).</li>
</ul>

<div class="callout warn"><b class="t">Las herramientas cambian rápido</b>
<p>Nombres de flags, rutas de config y modelos disponibles evolucionan cada pocas semanas. Los <b>conceptos</b> de este curso son estables; los <b>detalles de configuración</b> deben contrastarse con la documentación oficial de cada herramienta antes de adoptarlos como estándar del equipo. Donde hay riesgo de desactualización lo marcamos.</p></div>

<h2>Reglas de oro del curso</h2>
<div class="grid2">
  <div class="card"><h4>1. Tú eres el responsable</h4><p>El agente propone, tú firmas. Todo código que entra a producción lo entiendes y lo revisas.</p></div>
  <div class="card"><h4>2. Verificable o no existe</h4><p>Dale al agente una forma de comprobar su trabajo (tests, linters, build). Sin verificación, tienes opiniones.</p></div>
  <div class="card"><h4>3. Contexto antes que ingenio</h4><p>Un buen contexto vence a un prompt "mágico". Casi todos los fallos son de contexto.</p></div>
  <div class="card"><h4>4. Empieza simple</h4><p>Un prompt > un workflow > un agente. Sube de complejidad solo cuando midas que hace falta.</p></div>
</div>

<div class="lab"><h4>Laboratorio 0 · Diagnóstico</h4>
<p>Antes de empezar, anota: (a) 3 tareas repetitivas de tu semana, (b) qué herramienta de IA usas hoy y para qué, (c) qué te frustra. Al final del curso vuelves a esta lista y mides qué cambió.</p></div>
`,
quiz: [
  {q:'¿Cuál es la regla que más reduce el riesgo al usar agentes de código?', o:['Usar el modelo más grande','Darles una forma de verificar su trabajo (tests/build) y revisar siempre el resultado','Escribir prompts muy largos','Desactivar los permisos para que vayan más rápido'], a:1, w:'La verificación automática y la revisión humana son la base de un uso seguro.'},
  {q:'Orden recomendado de complejidad:', o:['Agente > workflow > prompt','Prompt > workflow > agente','Siempre empezar con multi-agente','Da igual'], a:1, w:'Sube de complejidad solo cuando midas que lo simple no alcanza.'}
]
});
