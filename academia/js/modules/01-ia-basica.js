(window.COURSE = window.COURSE || []).push({
id: 'ia-basica', part: '1 · Fundamentos', title: 'Qué es la IA (sin humo)', min: 20, level: 'Básico',
html: String.raw`
<p class="lead">Antes de usar herramientas hay que tener el modelo mental correcto. Un modelo mental erróneo es la causa #1 de frustración y de errores caros.</p>

<h2>Las capas: IA ⊃ ML ⊃ Deep Learning ⊃ LLM</h2>
<div class="flow"><span>IA</span><i>⊃</i><span>Machine Learning</span><i>⊃</i><span>Deep Learning</span><i>⊃</i><span>LLM (texto)</span></div>
<ul>
  <li><b>IA</b>: cualquier sistema que haga algo "inteligente" (incluye reglas escritas a mano).</li>
  <li><b>ML</b>: el sistema aprende patrones de datos en vez de reglas explícitas.</li>
  <li><b>Deep Learning</b>: ML con redes neuronales profundas.</li>
  <li><b>LLM</b>: red neuronal (transformer) entrenada con texto masivo para predecir el siguiente token. Los modelos actuales también procesan imágenes, audio y PDF (multimodal).</li>
</ul>

<h2>Software tradicional vs. software con LLM</h2>
<table>
<tr><th></th><th>Software tradicional</th><th>Con LLM</th></tr>
<tr><td>Lógica</td><td>Reglas explícitas, determinista</td><td>Probabilística, aprendida</td></tr>
<tr><td>Entrada</td><td>Estructurada</td><td>Lenguaje natural + datos</td></tr>
<tr><td>Error</td><td>Bug reproducible</td><td>A veces falla, a veces no</td></tr>
<tr><td>Testing</td><td>Unit tests exactos</td><td>Evals estadísticos</td></tr>
<tr><td>Se arregla con</td><td>Cambiar código</td><td>Cambiar contexto/prompt/herramientas</td></tr>
</table>

<h2>El modelo mental útil</h2>
<div class="callout"><b class="t">Un LLM es un predictor de texto extraordinariamente bueno</b>
<p>Dado un texto, calcula qué token es probable que siga, lo añade, y repite. Entrenado con tanto texto y código, esa predicción exhibe comprensión, razonamiento y habilidad para programar. Pero sigue siendo <b>predicción condicionada al contexto que le das</b>.</p></div>
<p>Consecuencias prácticas:</p>
<ul>
  <li>No "sabe" cosas de tu empresa ni de tu repo: <b>tienes que dárselas</b> (contexto).</li>
  <li>Puede inventar con total seguridad (alucinación) cuando falta información.</li>
  <li>No tiene memoria entre llamadas: lo que "recuerda" es lo que reenvías.</li>
  <li>Es sensible a cómo preguntas: mismo problema, distinta redacción, distinto resultado.</li>
  <li>Por sí solo solo produce texto. Para actuar (leer archivos, ejecutar tests) necesita <b>herramientas</b>.</li>
</ul>

<h2>Qué hace bien y qué hace mal</h2>
<div class="grid2">
  <div class="card"><h4>✅ Muy bueno en</h4><ul><li>Escribir y transformar código y texto</li><li>Explicar código desconocido</li><li>Generar tests, documentación, migraciones mecánicas</li><li>Resumir, clasificar, extraer datos</li><li>Razonar sobre problemas con contexto suficiente</li></ul></div>
  <div class="card"><h4>⚠️ Débil en</h4><ul><li>Hechos recientes o privados sin contexto</li><li>Cálculo exacto sin herramienta</li><li>Saber cuándo no sabe</li><li>Mantener coherencia en tareas muy largas sin estructura</li><li>Seguridad: puede introducir vulnerabilidades sutiles</li></ul></div>
</div>

<h2>Niveles de uso (de menor a mayor autonomía)</h2>
<ol>
  <li><b>Chat</b>: preguntas y respuestas, copias y pegas.</li>
  <li><b>Asistente en IDE</b>: autocompletado y edición asistida.</li>
  <li><b>Agente de código</b>: lee tu repo, edita, ejecuta, itera.</li>
  <li><b>Agentes en CI / automatizados</b>: corren sin ti en eventos (PR, issues).</li>
  <li><b>Sistemas multi-agente</b>: varios agentes coordinados.</li>
</ol>
<p>El curso recorre todo este camino. La habilidad clave no cambia: <b>especificar bien y verificar bien</b>.</p>

<div class="lab"><h4>Laboratorio 1 · Rompe el modelo</h4>
<p>En el chat de tu elección haz tres pruebas y anota resultados: (1) pregunta por una función interna inventada de tu empresa y mira si la alucina, (2) pídele multiplicar dos números de 8 dígitos, (3) pídele resumir un fragmento largo pegado. ¿Cuándo falló y por qué? Relaciónalo con "predice según contexto".</p></div>
`,
quiz: [
  {q:'¿Qué describe mejor a un LLM?', o:['Una base de datos de hechos verificados','Un modelo que predice el siguiente token según el contexto','Un motor de reglas','Un buscador de internet'], a:1, w:'Predice tokens condicionado al contexto; no consulta una base de hechos.'},
  {q:'Tu LLM inventa una función de tu API interna. ¿Qué falta casi seguro?', o:['Un modelo más grande','Contexto real: la documentación o el código de esa API','Subir la temperatura','Más paciencia'], a:1, w:'No conoce tu sistema; hay que dárselo (archivos, RAG, MCP).'},
  {q:'Para que un modelo ejecute tests en tu repo necesita:', o:['Más parámetros','Herramientas (tool use) que ejecuten comandos','Un prompt en mayúsculas','Fine-tuning obligatorio'], a:1, w:'Solo texto por sí mismo; las acciones vienen de tools.'}
]
});
