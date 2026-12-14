(window.COURSE = window.COURSE || []).push({
id: 'flujos-equipo', part: '3 · Herramientas de desarrollo', title: 'Flujos de trabajo reales con agentes (playbooks)', min: 40, level: 'Intermedio', isNew: true,
html: String.raw`
<p class="lead">Seis playbooks para las situaciones que se repiten en cualquier equipo: arreglar un bug, construir una feature, refactorizar, migrar, revisar PRs y atender un incidente. Cada uno dice <b>qué hace el agente, qué haces tú y dónde está el punto de control humano</b>.</p>

<h2>Dos formas de usar IA para programar</h2>
<div class="grid2">
  <div class="card"><h4>"Vibe coding"</h4><p>Pides, aceptas, ejecutas, repites. Excelente para prototipos desechables y exploración. Peligroso en código que vive: nadie entiende lo que se acumuló.</p></div>
  <div class="card"><h4>Ingeniería agéntica</h4><p>Spec, plan, tareas, verificación automática, revisión humana. Más lento al principio, mucho más rápido cuando el sistema crece. Es lo que este curso entrena.</p></div>
</div>

<h2>Antes de cualquier playbook: el bucle base</h2>
<div class="flow"><span>Explorar</span><i>→</i><span>Planear</span><i>→</i><span>Implementar</span><i>→</i><span>Verificar</span><i>→</i><span>Revisar</span><i>→</i><span>Entregar</span></div>
<p>El agente brilla en explorar, implementar y verificar. Tú aportas el <b>criterio</b>: qué problema resolver, qué compromiso aceptar, qué riesgo no correr.</p>

<h2>Playbook 1 · Corregir un bug</h2>
<ol class="steps">
  <li><b>Reproducir</b>Pega el error/log y los pasos. Pide: "escribe un test que lo reproduzca y falle por la razón correcta". Sin reproducción no hay arreglo verificable.</li>
  <li><b>Diagnosticar</b>"Formula hipótesis con la evidencia que las confirma; no cambies código aún." Revisa el razonamiento.</li>
  <li><b>Arreglar mínimo</b>Cambio más pequeño que pone el test en verde. Prohíbe "mejoras de paso".</li>
  <li><b>Verificar</b>Suite completa + lint + el caso manual original.</li>
  <li><b>Prevenir</b>Pregunta: "¿qué otro lugar tiene el mismo patrón de bug?" (búsqueda en el repo) y deja el test como regresión.</li>
</ol>
<div class="callout tip"><b class="t">Punto de control humano</b><p>Aprueba la hipótesis de causa raíz antes de que se escriba el arreglo. Es el paso donde más se equivocan los agentes.</p></div>

<h2>Playbook 2 · Construir una feature</h2>
<ol class="steps">
  <li><b>Spec con preguntas</b>El agente te interroga y escribe <code>docs/specs/x.md</code> (módulo 8). Tú apruebas.</li>
  <li><b>Plan técnico</b>En plan mode: archivos, enfoque, riesgos, migraciones. Tú corriges.</li>
  <li><b>Tareas</b>3–7 tareas, cada una con criterio de aceptación y un commit.</li>
  <li><b>Implementación tarea a tarea</b>Con TDD cuando es lógica de negocio: test que falla → código → verde.</li>
  <li><b>Revisión independiente</b>Subagente <code>reviewer</code> (o sesión nueva) sobre el diff completo.</li>
  <li><b>PR</b>Descripción generada desde el spec: contexto, cómo probar, riesgos, rollback.</li>
</ol>
<div class="callout tip"><b class="t">Puntos de control humano</b><p>Spec, plan y revisión final del diff. Entre medias, deja trabajar al agente con permisos acotados.</p></div>

<h2>Playbook 3 · Refactorizar sin romper</h2>
<ol class="steps">
  <li><b>Red de seguridad</b>Tests de caracterización sobre el comportamiento actual; deben pasar antes de tocar nada.</li>
  <li><b>Pasos pequeños</b>Un tipo de cambio por commit (renombrar, extraer función, mover). Tests tras cada uno.</li>
  <li><b>Sin cambios de comportamiento</b>Si el agente "arregla de paso" un bug, sepáralo en otro commit/PR.</li>
  <li><b>Medir</b>El objetivo debe ser medible: complejidad, tamaño, tiempo de build, número de usos del patrón viejo.</li>
</ol>
<p>Para cambios masivos y mecánicos (renombrar una API en 300 archivos), pide al agente que <b>escriba un script o codemod</b> en lugar de editar archivo por archivo: es determinista y revisable.</p>

<h2>Playbook 4 · Migración (librería, framework o versión)</h2>
<ol class="steps">
  <li><b>Inventario</b>"Busca todos los usos de X y clasifícalos por patrón." Resultado en una tabla.</li>
  <li><b>Guía oficial</b>Dale la guía de migración como contexto; evita que invente APIs de memoria.</li>
  <li><b>Plan por fases</b>Cada fase deja el sistema desplegable y con tests verdes.</li>
  <li><b>Ejecución en worktrees paralelos</b>Módulos independientes en ramas separadas (módulo 11).</li>
  <li><b>Reglas de parada</b>"Si un cambio altera comportamiento sin test que lo cubra, detente y pregunta."</li>
</ol>

<h2>Playbook 5 · Revisión de PRs con IA</h2>
<table>
<tr><th>Capa</th><th>Quién</th><th>Qué busca</th></tr>
<tr><td>Automática</td><td>CI: linter, tipos, tests, SAST</td><td>Lo determinista.</td></tr>
<tr><td>Revisor IA</td><td>Subagente/CI con prompt de revisión del equipo</td><td>Bugs probables, casos borde sin test, seguridad, inconsistencias con el spec.</td></tr>
<tr><td>Humana</td><td>Compañero</td><td>Diseño, trade-offs, mantenibilidad, <b>si el cambio debe existir</b>.</td></tr>
</table>
<ul>
  <li>Mide la <b>tasa de falsos positivos</b> del revisor IA: si la gente ignora sus comentarios, ya no revisa nada.</li>
  <li>El autor revisa su propio diff antes de pedir revisión humana: el agente genera más código del que parece.</li>
  <li>Etiqueta en el PR qué partes fueron generadas por IA solo si tu política lo exige; lo importante es que alguien <b>las entienda y responda por ellas</b>.</li>
</ul>

<h2>Playbook 6 · Incidente en producción</h2>
<ol class="steps">
  <li><b>Mitigar primero</b>Rollback, flag off, escalar. El agente no es quien decide ni ejecuta en producción.</li>
  <li><b>Línea de tiempo</b>El agente ordena logs/alertas/deploys en una cronología (con acceso de solo lectura).</li>
  <li><b>Hipótesis con evidencia</b>Pide a favor y en contra; distingue hechos de suposiciones.</li>
  <li><b>Postmortem</b>El agente redacta el borrador (qué pasó, impacto, causa, acciones); el equipo lo corrige.</li>
</ol>
<div class="callout bad"><b class="t">Nunca</b><p>Dar a un agente permisos de escritura sobre producción en medio de un incidente "para ir más rápido". Es cuando más cuesta un error.</p></div>

<h2>Higiene de sesión (aplica a todos los playbooks)</h2>
<ul>
  <li><b>Una sesión, un objetivo.</b> Cambia de tema → sesión nueva (o <code>/clear</code>).</li>
  <li><b>Revisa el diff siempre</b>, aunque los tests pasen. Los tests solo prueban lo que alguien pensó probar.</li>
  <li><b>Commits pequeños</b>: cada uno un punto de retorno.</li>
  <li><b>Anota decisiones</b> en el spec o NOTES.md; la sesión muere, el repo no.</li>
  <li><b>Rama o worktree propio</b> para trabajo autónomo; nunca directo en main.</li>
</ul>

<h2>¿Cuánto delegar? Una guía rápida</h2>
<table>
<tr><th>Tarea</th><th>Delegación recomendada</th></tr>
<tr><td>Boilerplate, tests, docs, scripts, migraciones mecánicas</td><td>Alta: agente + verificación automática</td></tr>
<tr><td>Features acotadas con buen spec</td><td>Media-alta: agente + revisión humana del plan y del diff</td></tr>
<tr><td>Diseño de arquitectura, modelado de dominio</td><td>Colaboración: el agente propone alternativas, tú decides</td></tr>
<tr><td>Seguridad crítica, dinero, datos personales</td><td>Baja: el agente asiste, humano diseña y revisa a fondo</td></tr>
<tr><td>Operaciones en producción</td><td>Solo lectura/diagnóstico; las acciones, humanas</td></tr>
</table>

<div class="lab"><h4>Laboratorio · Tu playbook de equipo</h4>
<p>Elige el flujo que más repiten en tu equipo (p. ej. bugs). Documenta tu propio playbook en una página: pasos, qué hace el agente, qué comandos/skills usa, punto de control humano y métrica de éxito (tiempo hasta PR, retrabajo, bugs escapados). Úsalo 5 veces, ajústalo y publícalo en el team-ai-kit.</p></div>
`,
quiz: [
  {q:'En el playbook de bugs, el paso que no debe omitirse es:', o:['Refactorizar todo el módulo','Reproducir el bug con un test que falle por la razón correcta','Subir la temperatura','Desplegar directo'], a:1, w:'Sin reproducción no hay forma objetiva de saber que se arregló ni de evitar regresiones.'},
  {q:'Para renombrar una API usada en 300 archivos, lo más fiable es:', o:['Editar archivo por archivo con el agente','Pedir un script/codemod determinista y revisarlo','Hacerlo a mano','Reescribir el proyecto'], a:1, w:'Un script es reproducible y revisable; la edición manual a escala introduce inconsistencias.'},
  {q:'La métrica clave de un revisor de PRs con IA es:', o:['Número de comentarios por PR','Tasa de falsos positivos / utilidad percibida','Longitud del comentario','Velocidad de respuesta'], a:1, w:'Un revisor ruidoso se ignora y deja de aportar; mide su precisión.'},
  {q:'En un incidente en producción, el agente debería tener:', o:['Permisos totales para ir más rápido','Acceso de solo lectura para diagnóstico; las acciones las hacen humanos','Ningún acceso nunca','Acceso de escritura a la BD'], a:1, w:'Bajo presión es cuando más cuestan los errores; el agente ayuda a entender, no a operar.'}
]
});
