(window.COURSE = window.COURSE || []).push({
id: 'evals', part: '6 · Producción', title: 'Evals y observabilidad', min: 35, level: 'Avanzado',
html: String.raw`
<p class="lead">"Parece que funciona" no es una métrica. Los evals son los tests unitarios del mundo LLM: sin ellos cada cambio de prompt, modelo o herramienta es una apuesta.</p>

<h2>Por qué evals</h2>
<ul>
  <li>Cambiar un prompt arregla un caso y rompe tres sin que lo notes.</li>
  <li>Un modelo nuevo no siempre mejora <i>tu</i> tarea.</li>
  <li>Te permiten decidir con datos: modelo barato vs. caro, workflow vs. agente.</li>
</ul>

<h2>Construir un eval en 5 pasos</h2>
<ol>
  <li><b>Casos reales</b>: 20–50 entradas de tu trabajo real (anonimizadas), incluyendo bordes y fallos conocidos.</li>
  <li><b>Criterio de éxito</b>: qué es una buena salida, de forma verificable.</li>
  <li><b>Graders</b>: cómo puntuar (ver tipos abajo).</li>
  <li><b>Línea base</b>: puntúa tu sistema actual.</li>
  <li><b>Itera</b>: cambia una cosa, repite, compara. Añade a la suite cada fallo nuevo en producción.</li>
</ol>

<h2>Tipos de grader</h2>
<table>
<tr><th>Tipo</th><th>Cómo</th><th>Mejor cuando</th></tr>
<tr><td><b>Código</b></td><td>Test, regex, schema, comparación exacta, ejecutar el resultado</td><td>Hay respuesta objetiva (preferido siempre que se pueda)</td></tr>
<tr><td><b>LLM-as-judge</b></td><td>Un modelo puntúa con una rúbrica</td><td>Calidad subjetiva: tono, completitud, relevancia</td></tr>
<tr><td><b>Humano</b></td><td>Revisión manual con rúbrica</td><td>Calibrar a los otros graders; casos críticos</td></tr>
</table>
<div class="callout warn"><b class="t">LLM-as-judge: úsalo con cuidado</b><p>Rúbrica específica y con escala corta, un criterio por juicio, pide razonamiento antes de la nota y <b>calibra con humanos</b> en una muestra. Los jueces tienen sesgos (prefieren respuestas largas o las de su propia familia).</p></div>

<h2>Ejemplo: eval de código en Python</h2>
<pre data-lang="python"><code>casos = [
    {"entrada": "suma los pares de [1,2,3,4]", "esperado": 6},
    {"entrada": "suma los pares de []",        "esperado": 0},
]

def generar_funcion(prompt: str) -&gt; str:
    ...   # llama al modelo; devuelve código de f(lista)

def puntuar(caso, codigo) -&gt; bool:
    ns = {}
    try:
        exec(codigo, ns)                       # ¡solo en sandbox!
        datos = eval(caso["entrada"].split("de ")[1])
        return ns["f"](datos) == caso["esperado"]
    except Exception:
        return False

aciertos = sum(puntuar(c, generar_funcion(c["entrada"])) for c in casos)
print(f"{aciertos}/{len(casos)}")</code></pre>

<h2>Plantilla de rúbrica para LLM-as-judge</h2>
<pre data-lang="prompt"><code>Eres un evaluador estricto. Puntúa la RESPUESTA a la PREGUNTA según:
- Corrección factual respecto a la REFERENCIA (0-2)
- Completitud: cubre todos los puntos clave de la REFERENCIA (0-2)
- Sin información inventada (0-1)

Primero escribe un razonamiento breve en &lt;razon&gt;, luego devuelve
&lt;puntaje&gt;N&lt;/puntaje&gt; (suma 0-5). No premies longitud.</code></pre>

<h2>Evals de agentes</h2>
<ul>
  <li>Evalúa el <b>resultado final</b> (¿pasan los tests? ¿el PR cumple?) más que el camino exacto.</li>
  <li>Mide también: nº de pasos, tokens, tiempo, errores de tool, intervenciones humanas.</li>
  <li>Entornos reproducibles: repo en commit fijo + tarea + test de aceptación oculto.</li>
  <li>Repite cada caso varias veces: hay varianza. Reporta tasa de éxito, no un solo resultado.</li>
</ul>

<h2>Evals para tu AGENTS.md / skills</h2>
<p>Trata cada skill como código: una lista de prompts que <b>deben</b> activarla y otros que <b>no</b>; un caso de tarea y su verificación. Corre la suite cuando cambies skills, reglas o de modelo.</p>

<h2>Observabilidad en producción</h2>
<table>
<tr><th>Registra</th><th>Para</th></tr>
<tr><td>Prompt/entrada, salida, modelo, versión de prompt</td><td>Reproducir y depurar</td></tr>
<tr><td>Cada llamada a tool (args, resultado, latencia, error)</td><td>Ver dónde se atasca el agente</td></tr>
<tr><td>Tokens de entrada/salida/caché</td><td>Costos</td></tr>
<tr><td>Feedback del usuario (👍/👎, ediciones)</td><td>Nuevos casos de eval</td></tr>
<tr><td>Tasa de fallos y de intervención humana</td><td>Salud del sistema</td></tr>
</table>
<p>Cierra el ciclo: <b>fallo en producción → caso nuevo en el eval → arreglo → regresión protegida</b>.</p>

<div class="lab"><h4>Laboratorio 16 · Tu suite de evals</h4>
<p>Para una de tus automatizaciones (p. ej. el extractor del Lab 4 o el RAG del Lab 12) crea 30 casos, un grader por código y, si aplica, uno LLM-as-judge calibrado en 10 casos con revisión humana. Ejecútala con dos modelos o dos prompts y presenta el comparativo de calidad y costo.</p></div>
`,
quiz: [
  {q:'Orden de preferencia de graders cuando se puede:', o:['LLM-judge > código','Código (determinista) > LLM-judge > humano para calibrar','Solo humano','Ninguno'], a:1, w:'Lo objetivo y determinista primero; judge para lo subjetivo; humanos calibran.'},
  {q:'¿Por qué repetir cada caso de un agente varias veces?', o:['Por aburrimiento','Hay varianza: se reporta tasa de éxito, no un único resultado','Para gastar tokens','No hace falta'], a:1, w:'Los LLM son estocásticos.'},
  {q:'Un fallo en producción debería:', o:['Ignorarse','Convertirse en un caso nuevo del eval','Borrarse del log','Reportarse solo al proveedor'], a:1, w:'Cierra el ciclo de mejora y previene regresiones.'}
]
});
