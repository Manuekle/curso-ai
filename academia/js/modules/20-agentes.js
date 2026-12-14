(window.COURSE = window.COURSE || []).push({
id: 'agentes', part: '5 · Agentes', title: 'Agentes: fundamentos y patrones', min: 40, level: 'Avanzado',
html: String.raw`
<p class="lead">Un agente es un LLM que, en un loop, decide qué herramienta usar según lo que observa, hasta cumplir un objetivo. Entender cuándo usarlo (y cuándo no) es la decisión de diseño más importante.</p>

<h2>El loop, paso a paso</h2>
<div class="widget" data-widget="agentloop"></div>
<p>Ese ciclo es el mismo en Claude Code, Codex y OpenCode. Lo que cambia es el conjunto de herramientas, el system prompt y los permisos.</p>

<h2>Workflow vs. agente</h2>
<table>
<tr><th></th><th>Workflow</th><th>Agente</th></tr>
<tr><td>Quién decide los pasos</td><td>Tu código</td><td>El modelo</td></tr>
<tr><td>Predecible</td><td>Alto</td><td>Menor</td></tr>
<tr><td>Costo / latencia</td><td>Bajo y estable</td><td>Mayor y variable</td></tr>
<tr><td>Ideal para</td><td>Tareas bien definidas y repetibles</td><td>Problemas abiertos con número de pasos incierto</td></tr>
</table>
<div class="callout tip"><b class="t">Regla</b><p>Usa lo más simple que funcione: una llamada → un workflow → un agente. Cada nivel añade costo, latencia y riesgo; solo súbelo si tus evals muestran que lo simple no alcanza.</p></div>

<h2>Patrones de workflow</h2>
<div class="grid2">
  <div class="card"><h4>1. Prompt chaining</h4><p>Pasos secuenciales con validación entre ellos. Ej.: generar → validar formato → traducir.</p></div>
  <div class="card"><h4>2. Routing</h4><p>Clasifica la entrada y la envía a un prompt/modelo especializado. Ej.: pregunta simple → modelo barato; compleja → modelo potente.</p></div>
  <div class="card"><h4>3. Paralelización</h4><p>Subtareas independientes a la vez (sectioning) o varias opiniones y votación (voting). Ej.: revisar un PR desde seguridad, rendimiento y estilo en paralelo.</p></div>
  <div class="card"><h4>4. Orchestrator-workers</h4><p>Un coordinador descompone dinámicamente y delega a workers. Ej.: cambios en un número variable de archivos.</p></div>
  <div class="card"><h4>5. Evaluator-optimizer</h4><p>Un modelo genera, otro critica con criterios; iteran. Ej.: traducción, código que debe pasar un linter estricto.</p></div>
  <div class="card"><h4>6. Agente autónomo</h4><p>Loop abierto con herramientas y feedback del entorno (tests, errores). Ej.: resolver un issue de principio a fin.</p></div>
</div>

<h2>Ingredientes de un buen agente</h2>
<ol>
  <li><b>Buenas herramientas</b> (módulo 16). Dedica más esfuerzo a diseñar las tools que al prompt.</li>
  <li><b>Feedback del entorno</b>: resultados reales de tests, compilador, linter. Un agente sin señal de verdad "alucina progreso".</li>
  <li><b>Criterio de parada</b>: definición explícita de "terminado" y límites (iteraciones, tokens, tiempo).</li>
  <li><b>Estado y memoria</b>: plan y notas fuera de la ventana (módulo 9).</li>
  <li><b>Puntos humanos</b>: aprobar acciones destructivas o irreversibles.</li>
  <li><b>Observabilidad</b>: trazas completas para depurar (módulo 27).</li>
</ol>

<h2>Cuándo NO usar un agente</h2>
<ul>
  <li>El camino es conocido y fijo → un workflow o un script.</li>
  <li>Alto riesgo y poca tolerancia al error sin supervisión.</li>
  <li>Necesitas latencia mínima o costo por llamada predecible.</li>
  <li>No puedes verificar automáticamente el resultado.</li>
</ul>

<h2>Multi-agente: úsalo con cautela</h2>
<p>Varios agentes ayudan a <b>paralelizar</b> investigación y a <b>aislar contextos</b>. Pero la coordinación es difícil: duplican trabajo, se contradicen y multiplican costos en tokens. Antes de ir a multi-agente, agota: mejores tools, mejor contexto, subagentes puntuales.</p>
<table>
<tr><th>Funciona bien</th><th>Funciona mal</th></tr>
<tr><td>Investigación en amplitud (varias fuentes en paralelo)</td><td>Tareas con muchas dependencias entre partes (mismo archivo)</td></tr>
<tr><td>Revisión desde ángulos distintos</td><td>Edición simultánea de código acoplado</td></tr>
<tr><td>Subtareas con contexto grande que no hace falta compartir</td><td>Cuando el costo de coordinar supera el beneficio</td></tr>
</table>

<h2>Modos de fallo típicos</h2>
<ul>
  <li><b>Bucles</b>: repite la misma acción. Solución: límites + detectar repetición.</li>
  <li><b>Deriva</b>: se aleja del objetivo en tareas largas. Solución: plan persistente y re-lectura del objetivo.</li>
  <li><b>Éxito falso</b>: declara terminado sin verificar. Solución: exigir salida de tests como evidencia.</li>
  <li><b>Sobre-ingeniería</b>: hace más de lo pedido. Solución: alcance explícito en el prompt.</li>
  <li><b>Contexto contaminado</b>: errores acumulados. Solución: reiniciar con resumen limpio.</li>
</ul>

<div class="lab"><h4>Laboratorio 13 · Workflow vs. agente</h4>
<p>Toma una tarea real (p. ej. "triage de issues nuevos"). Impleméntala (a) como workflow de 3 pasos y (b) como agente con tools. Corre ambos sobre 20 casos. Compara exactitud, costo en tokens y latencia. ¿Cuál elegirías en producción y por qué?</p></div>
`,
quiz: [
  {q:'La diferencia esencial entre workflow y agente:', o:['El tamaño del modelo','Quién decide la secuencia de pasos: el código (workflow) o el modelo (agente)','El lenguaje','El proveedor'], a:1, w:'Workflow: caminos predefinidos. Agente: el LLM dirige dinámicamente.'},
  {q:'Un agente declara "terminado" sin comprobar nada. Mitigación:', o:['Confiar','Exigir evidencia (salida de tests/build) como condición de cierre','Cambiar de color el tema','Más temperatura'], a:1, w:'La verificación externa evita el éxito falso.'},
  {q:'Multi-agente funciona mejor para:', o:['Editar el mismo archivo en paralelo','Investigación en amplitud y subtareas independientes','Cualquier tarea','Reducir costos siempre'], a:1, w:'Paraleliza y aísla contexto, pero con coste de coordinación.'}
]
});
