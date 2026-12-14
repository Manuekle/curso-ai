(window.COURSE = window.COURSE || []).push({
id: 'llm', part: '1 · Fundamentos', title: 'Cómo funciona un LLM por dentro', min: 30, level: 'Básico',
html: String.raw`
<p class="lead">No necesitas matemática de transformers. Sí necesitas entender tokens, contexto, muestreo y costos: son los mandos que controlas.</p>

<h2>1. Tokens</h2>
<p>El modelo no lee letras ni palabras: lee <b>tokens</b>. "programación" puede ser 2–3 tokens; un número largo, varios; código con símbolos, muchos. Todo se mide en tokens: límites, costo y velocidad.</p>
<div class="widget" data-widget="tokenizer"></div>

<h2>2. Ventana de contexto</h2>
<p>Es la "memoria de trabajo": <b>todo</b> lo que el modelo ve en una llamada (system prompt + historial + archivos + resultados de tools + su respuesta). Si no está en la ventana, el modelo no lo sabe. Ventanas grandes no significan atención perfecta: con mucho ruido la calidad baja (<i>context rot</i>).</p>
<div class="callout"><b class="t">Sin estado</b><p>Cada llamada a la API es independiente. El "chat" es tu cliente reenviando el historial completo cada vez. Por eso las conversaciones largas se vuelven lentas y caras.</p></div>

<h2>3. Generación: muestreo</h2>
<p>En cada paso el modelo produce una distribución de probabilidad sobre el siguiente token y se elige uno.</p>
<ul>
  <li><b>Temperature</b>: baja → determinista y conservador (código, extracción); alta → creativo y variable.</li>
  <li><b>Top-p / top-k</b>: recortan el conjunto de candidatos.</li>
  <li>Incluso con temperatura 0 los resultados pueden variar levemente entre llamadas. Diseña con esa tolerancia.</li>
</ul>
<p>Algunos modelos de razonamiento y APIs fijan o limitan estos parámetros: revisa la doc del modelo que uses.</p>

<h2>4. Cómo se entrena (idea general)</h2>
<div class="flow"><span>Pre-entrenamiento<br><small>texto/código masivo</small></span><i>→</i><span>Post-entrenamiento<br><small>instrucciones, preferencias (RLHF)</small></span><i>→</i><span>Refuerzo en tareas<br><small>razonar, usar tools, programar</small></span></div>
<ul>
  <li>El conocimiento tiene <b>fecha de corte</b>. Lo posterior hay que dárselo.</li>
  <li>El post-entrenamiento le da el "carácter de asistente" y la seguridad.</li>
  <li>Los modelos recientes se entrenan específicamente para <b>usar herramientas</b> y trabajar de forma agéntica.</li>
</ul>

<h2>5. Embeddings</h2>
<p>Un embedding convierte un texto en un vector (lista de números) donde la <b>cercanía = similitud de significado</b>. "Cómo reinicio mi contraseña" queda cerca de "olvidé mi clave". Es la base de la búsqueda semántica y RAG (módulos 18–19).</p>

<h2>6. Modelos de razonamiento</h2>
<p>Algunos modelos "piensan" generando tokens internos antes de responder (extended thinking / reasoning effort). Mejoran problemas difíciles (arquitectura, depuración, matemática) pero gastan más tokens y tiempo. Regla: <b>tarea simple → modelo rápido; tarea difícil → más razonamiento</b>.</p>

<h2>7. Familias de modelos y elección</h2>
<table>
<tr><th>Necesidad</th><th>Criterio</th></tr>
<tr><td>Autocompletado, clasificación, volumen alto</td><td>Modelo pequeño/rápido y barato</td></tr>
<tr><td>Trabajo diario de código y agentes</td><td>Modelo intermedio equilibrado</td></tr>
<tr><td>Diseño, bugs difíciles, refactor grande</td><td>Modelo más capaz + razonamiento</td></tr>
<tr><td>Datos sensibles que no pueden salir</td><td>Modelo open-weights local o contrato empresarial con retención cero</td></tr>
</table>
<p>No existe "el mejor modelo": existe el mejor para tu tarea, presupuesto y restricciones. Mide con tus propios evals (módulo 28).</p>

<h2>8. Costos</h2>
<p>Se factura por tokens de entrada y de salida (la salida es más cara). Lo que más pesa en agentes: <b>contexto grande reenviado en cada vuelta del loop</b>. El <b>prompt caching</b> abarata el prefijo repetido.</p>
<div class="widget" data-widget="cost"></div>
<p>Palancas, de mayor a menor impacto típico: (1) reducir contexto innecesario, (2) cachear el prefijo estable, (3) usar el modelo adecuado por tarea, (4) limitar salida, (5) evitar reintentos por prompts ambiguos.</p>

<h2>9. Alucinaciones: por qué y cómo bajarlas</h2>
<ul>
  <li><b>Por qué</b>: el modelo completa lo plausible; si falta el dato, completa igual.</li>
  <li><b>Mitigar</b>: dar fuentes reales (RAG/archivos), permitir decir "no sé", pedir citas literales, verificar con herramientas (ejecutar el código), usar evals.</li>
</ul>

<div class="lab"><h4>Laboratorio 2 · Mide tu contexto</h4>
<p>Toma un archivo de tu repo de ~300 líneas y estima sus tokens con el estimador. Calcula cuánto cuesta una sesión de agente que lo lee 15 veces (cada vuelta reenvía el contexto). Ajusta la calculadora con tus números: ¿qué cambia más el resultado, el caché o el precio por token?</p></div>
`,
quiz: [
  {q:'¿Qué ocurre con lo que NO está en la ventana de contexto?', o:['El modelo lo recuerda de sesiones anteriores','El modelo no lo sabe en esa llamada','Lo busca en internet automáticamente','Lo infiere siempre bien'], a:1, w:'Cada llamada es independiente; solo existe lo enviado.'},
  {q:'¿Qué palanca suele pesar más en el costo de un agente de código?', o:['El color del tema','El contexto grande reenviado en cada vuelta del loop','El idioma del prompt','El nombre del repo'], a:1, w:'El contexto acumulado se paga en cada iteración; caché y recorte de contexto ayudan mucho.'},
  {q:'Para extraer datos a JSON de forma consistente, la temperature debería ser:', o:['Alta','Baja','Da igual','Negativa'], a:1, w:'Baja favorece salidas deterministas y consistentes.'},
  {q:'Un embedding sirve para:', o:['Comprimir el repo','Medir similitud semántica entre textos','Cifrar prompts','Reducir la temperatura'], a:1, w:'Vectores cercanos = significados similares: base de RAG.'}
]
});
