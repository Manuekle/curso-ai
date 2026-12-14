(window.COURSE = window.COURSE || []).push({
id: 'api-llm', part: '1 · Fundamentos', title: 'Llamar a un LLM por API: del curl al código', min: 40, level: 'Básico', isNew: true,
html: String.raw`
<p class="lead">Todo agente, chatbot o automatización empieza igual: <b>una petición HTTP con mensajes y una respuesta con texto</b>. Entender esa llamada, sus parámetros y sus fallos es la base para el resto del curso.</p>

<h2>Anatomía de una llamada</h2>
<div class="flow"><span>system</span><i>+</i><span>messages (user / assistant)</span><i>+</i><span>parámetros</span><i>→</i><span>API</span><i>→</i><span>content + usage + stop_reason</span></div>
<table>
<tr><th>Campo</th><th>Para qué sirve</th><th>Nota práctica</th></tr>
<tr><td><code>model</code></td><td>Qué modelo responde</td><td>Centralízalo en una variable/config; cambiará varias veces al año.</td></tr>
<tr><td><code>system</code></td><td>Rol, reglas y formato persistentes</td><td>Va aparte de los mensajes en la mayoría de las APIs.</td></tr>
<tr><td><code>messages</code></td><td>Historial alternado user/assistant</td><td>La API es <b>sin estado</b>: tú reenvías todo el historial en cada llamada.</td></tr>
<tr><td><code>max_tokens</code></td><td>Tope de tokens de salida</td><td>Si se corta, <code>stop_reason</code> será <code>max_tokens</code>: no asumas que terminó.</td></tr>
<tr><td><code>temperature</code></td><td>Aleatoriedad</td><td>Baja para extracción/código; algunos modelos de razonamiento la fijan o ignoran.</td></tr>
<tr><td><code>tools</code></td><td>Herramientas que el modelo puede pedir</td><td>Ver módulo 16.</td></tr>
<tr><td><code>usage</code> (respuesta)</td><td>Tokens de entrada/salida consumidos</td><td>Regístralo siempre: es tu base de costos y de depuración.</td></tr>
</table>
<div class="callout"><b class="t">Sin estado = tu responsabilidad</b><p>El "recuerdo" de un chat es tu código reenviando mensajes. Eso explica por qué el costo crece con la conversación y por qué compactar el historial (módulo 9) importa.</p></div>

<h2>1. Tu primera llamada (curl)</h2>
<pre data-lang="bash"><code>curl https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{
    "model": "MODEL_ID",
    "max_tokens": 300,
    "system": "Eres un revisor de código conciso.",
    "messages": [{"role": "user", "content": "Explica qué hace: [x for x in a if x % 2 == 0]"}]
  }'</code></pre>
<p>La respuesta trae <code>content</code> (lista de bloques), <code>usage</code> y <code>stop_reason</code>. Sustituye <code>MODEL_ID</code> por un modelo vigente de la documentación de tu proveedor. Las demás APIs (OpenAI, Gemini) cambian nombres y rutas, pero la estructura es la misma.</p>

<h2>2. Con SDK (Python y TypeScript)</h2>
<pre data-lang="python"><code>import anthropic

client = anthropic.Anthropic()          # lee ANTHROPIC_API_KEY del entorno

resp = client.messages.create(
    model="MODEL_ID",
    max_tokens=500,
    system="Responde en español y en máximo 5 líneas.",
    messages=[{"role": "user", "content": "¿Qué es una condición de carrera?"}],
)
print(resp.content[0].text)
print(resp.usage.input_tokens, resp.usage.output_tokens, resp.stop_reason)</code></pre>
<pre data-lang="ts"><code>import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();         // lee ANTHROPIC_API_KEY del entorno

const resp = await client.messages.create({
  model: "MODEL_ID",
  max_tokens: 500,
  system: "Responde en español y en máximo 5 líneas.",
  messages: [{ role: "user", content: "¿Qué es una condición de carrera?" }],
});
const block = resp.content[0];
if (block.type === "text") console.log(block.text);
console.log(resp.usage, resp.stop_reason);</code></pre>

<h2>3. Conversación multi-turno</h2>
<pre data-lang="python"><code>history = []

def ask(text):
    history.append({"role": "user", "content": text})
    r = client.messages.create(model="MODEL_ID", max_tokens=600, messages=history)
    answer = r.content[0].text
    history.append({"role": "assistant", "content": answer})   # reenvías TODO cada vez
    return answer

ask("Tengo un endpoint lento en /reports")
ask("Es Django + Postgres. ¿Por dónde empiezo?")   # el modelo "recuerda" porque lo reenviaste</code></pre>

<h2>4. Streaming</h2>
<p>Sin streaming esperas la respuesta completa (a veces decenas de segundos). Con streaming recibes tokens según se generan: mejor UX y menos riesgo de timeouts en respuestas largas.</p>
<pre data-lang="python"><code>with client.messages.stream(model="MODEL_ID", max_tokens=1000,
                            messages=[{"role": "user", "content": "Escribe un README para mi CLI"}]) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)</code></pre>

<h2>5. Salida estructurada de verdad</h2>
<p>Pedir "responde en JSON" funciona casi siempre, pero <b>casi</b> no basta en producción. Dos patrones fiables:</p>
<div class="grid2">
  <div class="card"><h4>A · Tool como esquema</h4><p>Defines una tool con <code>input_schema</code> (JSON Schema) y fuerzas su uso (<code>tool_choice</code>). El modelo devuelve argumentos que respetan el esquema. Muy usado en extracción.</p></div>
  <div class="card"><h4>B · Validar y reintentar</h4><p>Pides JSON, lo parseas con Pydantic/Zod. Si falla, reenvías el error de validación al modelo y reintentas 1–2 veces. Funciona con cualquier proveedor.</p></div>
</div>
<pre data-lang="python"><code>from pydantic import BaseModel, ValidationError

class Ticket(BaseModel):
    categoria: str            # "bug" | "feature" | "duda"
    prioridad: int            # 1..3
    resumen: str

def extraer(texto, intentos=2):
    prompt = "Extrae un JSON con categoria, prioridad(1-3), resumen. Solo JSON.\n\n" + texto
    for _ in range(intentos + 1):
        raw = client.messages.create(model="MODEL_ID", max_tokens=300,
              messages=[{"role": "user", "content": prompt}]).content[0].text
        try:
            return Ticket.model_validate_json(raw)
        except ValidationError as e:
            prompt += "\n\nTu respuesta anterior no validó: " + str(e) + "\nCorrige y devuelve solo JSON."
    raise RuntimeError("No se obtuvo JSON válido")</code></pre>

<h2>6. Errores, reintentos y límites</h2>
<table>
<tr><th>Situación</th><th>Código típico</th><th>Qué hacer</th></tr>
<tr><td>Límite de tasa</td><td>429</td><td>Backoff exponencial con jitter; respeta <code>retry-after</code>.</td></tr>
<tr><td>Sobrecarga del proveedor</td><td>5xx / 529</td><td>Reintentar con backoff; tener un modelo/proveedor de respaldo.</td></tr>
<tr><td>Petición inválida</td><td>400</td><td>No reintentar: es un bug tuyo (esquema, tokens, mensaje vacío).</td></tr>
<tr><td>Autenticación</td><td>401 / 403</td><td>No reintentar; revisar clave y permisos.</td></tr>
<tr><td>Respuesta cortada</td><td>stop_reason = max_tokens</td><td>Subir el tope o pedir continuar; nunca tratarla como completa.</td></tr>
<tr><td>Timeout</td><td>—</td><td>Usa streaming para respuestas largas; timeouts explícitos.</td></tr>
</table>
<p>Los SDK oficiales ya reintentan algunos errores transitorios; configura <code>max_retries</code> y timeouts en lugar de reinventar. Detalle de idempotencia, colas y rate limiting en el módulo 26.</p>

<h2>7. Palancas de costo y latencia</h2>
<ul>
  <li><b>Prompt caching</b>: marca el prefijo estable (system, documentación, herramientas) para reutilizarlo; las lecturas de caché cuestan una fracción. Ordena el prompt: <b>lo estático primero, lo variable al final</b>.</li>
  <li><b>Batch API</b>: tareas no urgentes (evals, clasificación masiva) en lote, a menor precio y con resultados diferidos.</li>
  <li><b>Modelo adecuado</b>: pequeño para clasificar/extraer, grande para razonar (módulo 27).</li>
  <li><b>Menos tokens de entrada</b>: recorta contexto irrelevante; es lo que más pesa en agentes.</li>
  <li><b>max_tokens realista</b> y respuestas concisas por instrucción.</li>
</ul>
<pre data-lang="python"><code># Ejemplo: cachear un system prompt largo (la sintaxis exacta: confirma en la doc del proveedor)
r = client.messages.create(
    model="MODEL_ID", max_tokens=400,
    system=[{"type": "text", "text": REGLAS_LARGAS_DEL_EQUIPO,
             "cache_control": {"type": "ephemeral"}}],
    messages=[{"role": "user", "content": "Revisa este diff: ..."}],
)
print(r.usage)   # fíjate en los tokens leídos/escritos de caché</code></pre>

<h2>8. Buenas prácticas mínimas</h2>
<ul>
  <li>La API key <b>nunca</b> en el frontend ni en el repo: variable de entorno o gestor de secretos, y proxy en tu backend.</li>
  <li>Registra por llamada: modelo, tokens in/out, latencia, <code>stop_reason</code>, id de petición.</li>
  <li>Envuelve el cliente en <b>una</b> función/clase del proyecto: así cambias de proveedor, añades reintentos y métricas en un solo sitio.</li>
  <li>Trata la salida del modelo como <b>entrada no confiable</b>: valida antes de ejecutar, guardar o mostrar.</li>
</ul>

<div class="widget" data-widget="tokenizer"></div>
<div class="widget" data-widget="cost"></div>

<div class="lab"><h4>Laboratorio · Tu cliente LLM mínimo</h4>
<p>Crea un módulo <code>llm.py</code> (o <code>llm.ts</code>) con una función <code>ask(system, messages, schema=None)</code> que: (1) llama a la API, (2) reintenta 429/5xx con backoff, (3) registra tokens y latencia en un log JSON, (4) valida la salida si hay esquema. Úsalo para clasificar 20 tickets reales o inventados y calcula el costo total.</p></div>
`,
quiz: [
  {q:'Una API de chat es "sin estado". ¿Qué implica?', o:['El modelo recuerda todo automáticamente','Tú reenvías el historial relevante en cada llamada','No se puede hacer multi-turno','Solo funciona con streaming'], a:1, w:'El contexto de la conversación lo gestiona tu código; por eso el costo crece con el historial.'},
  {q:'La respuesta llega con stop_reason = max_tokens. Correcto es:', o:['Está completa','Está cortada: aumentar el tope o continuar la generación','Es un error de red','Hay que repetirla idéntica'], a:1, w:'Significa que el modelo se quedó sin presupuesto de salida; la respuesta puede estar a medias.'},
  {q:'Para obtener JSON fiable en producción conviene:', o:['Solo escribir "responde en JSON" en mayúsculas','Forzar un esquema (tool/structured output) o validar con Pydantic/Zod y reintentar','Subir la temperatura','Usar el modelo más caro'], a:1, w:'Esquema + validación + reintento acotado convierte "casi siempre" en "casi nunca falla y lo detectas".'},
  {q:'Para que el prompt caching rinda, ordena el prompt así:', o:['Lo variable primero y lo fijo al final','Lo estático (system, docs) primero y lo variable al final','Da igual','Todo en un solo mensaje corto'], a:1, w:'El caché reutiliza un prefijo idéntico; cualquier cambio al inicio invalida todo lo posterior.'}
]
});
