(window.COURSE = window.COURSE || []).push({
id: 'produccion-costos', part: '6 · Producción', title: 'De prototipo a producción: observabilidad, costos y elección de modelos', min: 45, level: 'Avanzado', isNew: true,
html: String.raw`
<p class="lead">Un prototipo que funciona en tu portátil no es un sistema. Producción significa <b>ver lo que pasa, controlar lo que cuesta y poder cambiar de modelo sin miedo</b>. Este módulo reúne observabilidad, caché, colas, costos y criterios de selección de modelos.</p>

<h2>Checklist: prototipo → producción</h2>
<table>
<tr><th>Área</th><th>Prototipo</th><th>Producción</th></tr>
<tr><td>Errores</td><td>Crash o texto raro</td><td>Reintentos, fallback, mensajes útiles, disyuntores</td></tr>
<tr><td>Visibilidad</td><td>print()</td><td>Logs estructurados, trazas, métricas, alertas</td></tr>
<tr><td>Calidad</td><td>"Parece que funciona"</td><td>Evals en CI, golden set, monitoreo de deriva</td></tr>
<tr><td>Costo</td><td>Sorpresa a fin de mes</td><td>Presupuesto, límites por usuario/tarea, tablero</td></tr>
<tr><td>Seguridad</td><td>Clave en el código</td><td>Secretos gestionados, mínimo privilegio, auditoría</td></tr>
<tr><td>Escala</td><td>1 usuario</td><td>Colas, concurrencia limitada, caché, autoescalado</td></tr>
<tr><td>Cambios</td><td>Editar el prompt en vivo</td><td>Prompts versionados, despliegue gradual, rollback</td></tr>
</table>

<h2>Observabilidad: los tres pilares aplicados a LLMs</h2>
<div class="grid2">
  <div class="card"><h4>Logs</h4><p>JSON estructurado por llamada: <code>request_id</code>, usuario/tenant, modelo, versión del prompt, tokens in/out/caché, latencia, <code>stop_reason</code>, resultado (ok/error). <b>Redacta datos sensibles</b> antes de guardar.</p></div>
  <div class="card"><h4>Trazas</h4><p>Un árbol por tarea: llamada LLM → tool → llamada LLM… con tiempos y costos. Imprescindible en agentes y RAG (OpenTelemetry, Langfuse, LangSmith u otros).</p></div>
  <div class="card"><h4>Métricas</h4><p>p50/p95/p99 de latencia, TTFT, tasa de error por tipo, tokens y USD por tarea, tasa de aciertos de caché, tasa de escalado a humano.</p></div>
  <div class="card"><h4>Calidad en producción</h4><p>Feedback del usuario (👍/👎), muestreo con revisión humana, evaluadores automáticos sobre una muestra del tráfico.</p></div>
</div>
<pre data-lang="python"><code>import time, json, logging
log = logging.getLogger("llm")

def llamar_con_telemetria(tarea_id, prompt_version, **kw):
    t0 = time.time()
    try:
        r = client.messages.create(**kw)
        log.info(json.dumps({"tarea": tarea_id, "prompt_v": prompt_version, "modelo": kw["model"],
            "in": r.usage.input_tokens, "out": r.usage.output_tokens, "stop": r.stop_reason,
            "ms": int((time.time() - t0) * 1000), "ok": True}))
        return r
    except Exception as e:
        log.error(json.dumps({"tarea": tarea_id, "modelo": kw["model"], "ok": False,
                              "error": type(e).__name__, "ms": int((time.time() - t0) * 1000)}))
        raise</code></pre>

<h2>Costos: de dónde sale cada dólar</h2>
<div class="flow"><span>Tokens de entrada</span><i>+</i><span>Tokens de salida (más caros)</span><i>+</i><span>Razonamiento extendido</span><i>+</i><span>Herramientas / búsqueda</span><i>×</i><span>Número de llamadas</span></div>
<p>En agentes, el factor que más se dispara es <b>entrada × número de vueltas</b>: cada vuelta reenvía todo el contexto acumulado. Por eso el costo de una sesión larga crece más que linealmente.</p>
<div class="widget" data-widget="cost"></div>

<h2>Palancas de optimización (en orden de impacto típico)</h2>
<ol class="steps">
  <li><b>Menos contexto</b>Recorta lo irrelevante, trunca salidas de tools, compacta historiales, desactiva MCP que no usas (módulo 9).</li>
  <li><b>Prompt caching</b>Prefijos estables cachéados; lecturas de caché a una fracción del precio (módulo 3).</li>
  <li><b>Enrutado de modelos</b>Pequeño para lo simple, grande para lo difícil, decidido por un clasificador o reglas.</li>
  <li><b>Batch</b>Tareas diferibles en lote a precio reducido.</li>
  <li><b>Caché de respuestas</b>Misma pregunta, misma respuesta (clave exacta o semántica con cuidado y TTL).</li>
  <li><b>Salidas cortas</b>Pide formato conciso y fija max_tokens razonable.</li>
  <li><b>Evitar trabajo innecesario</b>¿Esa tarea necesita un LLM? Una regex, una consulta SQL o un clasificador clásico cuestan 1000× menos.</li>
</ol>
<div class="widget" data-widget="router"></div>

<h2>Control de gasto</h2>
<ul>
  <li><b>Presupuesto por tarea</b>: al superar N tokens/USD, el agente se detiene y reporta.</li>
  <li><b>Cuotas por usuario y por equipo</b>, con alertas al 50/80/100 %.</li>
  <li><b>Etiquetas de costo</b> (tenant, feature, versión de prompt) para saber <i>qué</i> gasta.</li>
  <li><b>Tablero semanal</b>: costo por tarea resuelta (no por llamada). La métrica de negocio es "USD por resultado útil".</li>
</ul>

<h2>Elegir modelo (sin casarte con ninguno)</h2>
<table>
<tr><th>Criterio</th><th>Pregunta</th></tr>
<tr><td>Calidad en TU tarea</td><td>¿Qué dice tu eval? Los benchmarks públicos orientan, no deciden.</td></tr>
<tr><td>Latencia</td><td>¿Hay un humano esperando? TTFT y velocidad de generación.</td></tr>
<tr><td>Costo por resultado</td><td>Precio por token × tokens necesarios × reintentos.</td></tr>
<tr><td>Ventana de contexto</td><td>¿Cabe lo que necesitas sin degradar calidad?</td></tr>
<tr><td>Capacidades</td><td>Tool use fiable, salida estructurada, visión, razonamiento, idioma español.</td></tr>
<tr><td>Privacidad y cumplimiento</td><td>Residencia de datos, retención cero, contratos, certificaciones.</td></tr>
<tr><td>Disponibilidad</td><td>Límites de tasa, SLA, proveedor de respaldo.</td></tr>
</table>
<h3>API gestionada vs. modelos abiertos propios</h3>
<table>
<tr><th></th><th>API de proveedor</th><th>Open-weights autohospedado</th></tr>
<tr><td>Arranque</td><td>Minutos</td><td>Semanas (GPUs, serving, monitoreo)</td></tr>
<tr><td>Calidad en la frontera</td><td>Normalmente superior</td><td>Muy buena y cerrando distancia; depende del tamaño</td></tr>
<tr><td>Costo a bajo volumen</td><td>Bajo (pagas por uso)</td><td>Alto (infraestructura fija)</td></tr>
<tr><td>Costo a volumen enorme</td><td>Puede ser alto</td><td>Puede ser menor si hay buena utilización</td></tr>
<tr><td>Datos</td><td>Salen de tu infraestructura (con contratos)</td><td>Se quedan dentro</td></tr>
<tr><td>Operación</td><td>La del proveedor</td><td>Tuya: actualizaciones, escalado, seguridad</td></tr>
</table>
<h3>¿Fine-tuning, RAG o prompt?</h3>
<ul>
  <li><b>Prompt + contexto</b> primero: barato, reversible, itera en minutos.</li>
  <li><b>RAG</b> cuando el conocimiento cambia o es privado y necesitas citas.</li>
  <li><b>Fine-tuning</b> para estilo, formato o comportamiento estable a gran escala o para destilar un modelo pequeño; <b>no</b> para inyectar hechos que cambian.</li>
</ul>

<h2>Cambiar de modelo sin dolor</h2>
<ol class="steps">
  <li><b>Abstracción</b>Un único cliente interno; el nombre del modelo en configuración, no esparcido por el código.</li>
  <li><b>Eval como puerta</b>Un modelo nuevo entra solo si pasa tu suite igual o mejor (módulo 28).</li>
  <li><b>Despliegue gradual</b>5 % → 25 % → 100 % del tráfico con comparación de métricas y rollback inmediato.</li>
  <li><b>Fallback</b>Modelo/proveedor secundario ante caída o saturación.</li>
  <li><b>Prompts por modelo</b>Un prompt optimizado para un modelo puede rendir peor en otro: reevalúa.</li>
</ol>

<h2>Escalabilidad y latencia</h2>
<ul>
  <li><b>Streaming</b> para mejorar la latencia percibida.</li>
  <li><b>Concurrencia limitada</b> con colas y backpressure; respeta los límites del proveedor.</li>
  <li><b>Paralelizar</b> subtareas independientes; <b>no</b> paralelizar lo que depende una de otra.</li>
  <li><b>Timeouts y presupuestos de tiempo</b> por etapa; degradación elegante (respuesta parcial o más simple) antes que error.</li>
  <li><b>Idempotencia</b> en todos los pasos para poder reanudar tras fallos (módulo 26).</li>
</ul>

<div class="lab"><h4>Laboratorio · Tablero de costo y calidad</h4>
<p>Instrumenta tu agente o workflow para registrar por tarea: tokens, USD, latencia, pasos y éxito (según tu eval). Ejecuta 50 tareas con dos configuraciones (p. ej. modelo único vs. enrutado, con y sin caché). Presenta una tabla: <i>USD por tarea resuelta</i>, p95 de latencia y tasa de éxito, y recomienda cuál desplegar.</p></div>
`,
quiz: [
  {q:'En un agente, el costo crece más que linealmente porque:', o:['El modelo se vuelve más caro','Cada vuelta reenvía todo el contexto acumulado','Las tools son caras','Los tokens de salida cuestan más'], a:1, w:'Entrada × número de vueltas: por eso conviene recortar y compactar contexto.'},
  {q:'La mejor métrica de costo de negocio es:', o:['USD por llamada','USD por tarea resuelta con éxito','Tokens totales','Número de usuarios'], a:1, w:'Una llamada barata que falla cuesta más que una cara que resuelve.'},
  {q:'Para adoptar un modelo nuevo con seguridad:', o:['Cambiarlo directamente en producción','Pasar tu suite de evals y desplegar gradualmente con rollback','Fiarte del ranking público','Esperar un año'], a:1, w:'Eval como puerta + despliegue gradual protegen de regresiones silenciosas.'},
  {q:'El fine-tuning NO es la mejor opción para:', o:['Fijar un formato de salida','Inyectar conocimiento que cambia con frecuencia','Destilar a un modelo pequeño','Ajustar el tono'], a:1, w:'El conocimiento cambiante se resuelve con RAG; el fine-tuning fija comportamiento estable.'}
]
});
