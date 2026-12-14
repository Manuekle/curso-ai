(window.COURSE = window.COURSE || []).push({
id: 'tool-use', part: '4 · Tool use, MCP y RAG', title: 'Tool use (function calling)', min: 30, level: 'Intermedio',
html: String.raw`
<p class="lead">Es el mecanismo que convierte un generador de texto en algo que actúa. Todo lo demás (agentes, MCP, skills con scripts) se apoya aquí.</p>

<h2>Cómo funciona</h2>
<div class="flow"><span>1. Defines tools (nombre, descripción, schema)</span><i>→</i><span>2. Envías mensaje + tools</span><i>→</i><span>3. El modelo responde con tool_use</span><i>→</i><span>4. TU CÓDIGO ejecuta la función</span><i>→</i><span>5. Devuelves tool_result</span><i>→</i><span>6. El modelo continúa</span></div>
<div class="callout"><b class="t">Idea clave</b><p>El modelo <b>nunca ejecuta nada</b>. Solo pide "llama a X con estos argumentos". Tu código decide si lo ejecuta, con qué permisos y qué devuelve. Ahí está el control y la seguridad.</p></div>

<h2>Ejemplo completo (Python, SDK de Anthropic)</h2>
<pre data-lang="python"><code>import anthropic, json
client = anthropic.Anthropic()          # lee ANTHROPIC_API_KEY del entorno

tools = [{
    "name": "obtener_pedido",
    "description": "Obtiene un pedido por su ID. Devuelve estado, total y líneas. "
                   "Úsalo cuando el usuario pregunte por un pedido concreto.",
    "input_schema": {
        "type": "object",
        "properties": {"pedido_id": {"type": "string", "description": "Ej: ORD-1042"}},
        "required": ["pedido_id"],
    },
}]

def obtener_pedido(pedido_id: str) -&gt; dict:
    return {"id": pedido_id, "estado": "enviado", "total": 129.9}   # simulado

messages = [{"role": "user", "content": "¿Cómo va el pedido ORD-1042?"}]

while True:
    resp = client.messages.create(
        model="claude-sonnet-5-5", max_tokens=1024, tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})

    if resp.stop_reason != "tool_use":
        print("".join(b.text for b in resp.content if b.type == "text"))
        break

    results = []
    for b in resp.content:
        if b.type == "tool_use":
            out = obtener_pedido(**b.input)            # TU código ejecuta
            results.append({"type": "tool_result", "tool_use_id": b.id,
                            "content": json.dumps(out)})
    messages.append({"role": "user", "content": results})</code></pre>
<p>Estas ~30 líneas <b>son</b> un agente mínimo: un loop que se repite mientras el modelo pida herramientas. El resto del curso son variaciones sobre este esqueleto.</p>

<h2>Diseñar buenas tools</h2>
<ol>
  <li><b>Nombre y descripción claros</b>: la descripción es el "prompt" de la tool. Di qué hace, cuándo usarla y cuándo NO.</li>
  <li><b>Pocos parámetros, tipados</b>, con <code>enum</code> cuando aplique y ejemplos.</li>
  <li><b>Salidas útiles y compactas</b>: devuelve lo necesario, no 10.000 líneas. Pagina o permite filtrar.</li>
  <li><b>Errores accionables</b>: "Pedido no encontrado. IDs válidos tienen formato ORD-####" ayuda al modelo a corregirse.</li>
  <li><b>Consolida</b>: una tool que hace el flujo completo suele ser mejor que cinco micro-tools que el modelo debe encadenar.</li>
  <li><b>Idempotencia y seguridad</b>: separa lectura de escritura; las destructivas piden confirmación.</li>
  <li><b>Pocas tools</b>: con decenas el modelo se confunde. Expón solo las necesarias por contexto.</li>
</ol>

<h3>Mala vs. buena descripción</h3>
<div class="grid2">
  <div class="card"><h4>❌</h4><pre><code>"description": "busca cosas"</code></pre></div>
  <div class="card"><h4>✅</h4><pre><code>"description": "Busca clientes por email o nombre
parcial. Devuelve máx. 10 con id, nombre y
plan. Para obtener el detalle usa
obtener_cliente. No sirve para buscar pedidos."</code></pre></div>
</div>

<h2>Herramientas del lado del servidor</h2>
<p>Algunas APIs ofrecen tools ya ejecutadas por el proveedor (búsqueda web, ejecución de código, etc.). Las tools propias las ejecutas tú. Puedes mezclar ambas.</p>

<h2>Ejecución paralela y control</h2>
<ul>
  <li>El modelo puede pedir varias tools a la vez: ejecútalas en paralelo y devuelve todos los resultados juntos.</li>
  <li>Pon un <b>máximo de iteraciones</b> y de tokens para evitar loops infinitos y costos descontrolados.</li>
  <li>Registra cada llamada (qué tool, argumentos, resultado, latencia).</li>
</ul>

<div class="lab"><h4>Laboratorio 10 · Tu primer agente</h4>
<p>Implementa el loop con 3 tools reales de tu entorno: <code>leer_archivo</code>, <code>listar_directorio</code> y <code>ejecutar_tests</code> (con lista blanca de comandos). Pídele "encuentra por qué falla test X". Añade límite de 15 iteraciones y logging de cada paso.</p></div>
`,
quiz: [
  {q:'¿Quién ejecuta realmente la función en tool use?', o:['El modelo','Tu código (el cliente/harness)','El proveedor siempre','Nadie'], a:1, w:'El modelo solo solicita; tú decides si ejecutar y qué devolver.'},
  {q:'El loop de un agente termina cuando:', o:['Pasan 10 segundos','El modelo responde sin pedir más tools (stop_reason distinto de tool_use)','Se acaba la RAM','El usuario cierra sesión'], a:1, w:'Mientras haya tool_use se ejecuta y se vuelve a llamar.'},
  {q:'Una buena descripción de tool incluye:', o:['Solo el nombre','Qué hace, cuándo usarla y límites','Un chiste','Su código fuente'], a:1, w:'La descripción guía la decisión del modelo.'}
]
});
