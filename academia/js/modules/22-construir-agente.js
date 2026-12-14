(window.COURSE = window.COURSE || []).push({
id: 'construir-agente', part: '5 · Agentes', title: 'Construye tu propio agente de código (mini Claude Code)', min: 60, level: 'Avanzado', isNew: true,
html: String.raw`
<p class="lead">La mejor forma de dejar de ver a los agentes como magia es <b>escribir uno</b>. En ~120 líneas construyes un agente que lee archivos, edita, ejecuta comandos y itera hasta terminar. Es, en esencia, lo mismo que hacen Claude Code, Codex y OpenCode; la diferencia está en la ingeniería alrededor.</p>

<div class="callout"><b class="t">Qué vas a descubrir</b><p>Un agente de código = <b>modelo + loop + 3-5 herramientas + permisos + gestión de contexto</b>. Lo demás (UI, skills, MCP, subagentes, hooks) son capas encima de este núcleo.</p></div>

<h2>Arquitectura mínima</h2>
<div class="flow"><span>Tarea</span><i>→</i><span>messages[]</span><i>→</i><span>LLM + tools</span><i>→</i><span>tool_use?</span><i>→</i><span>Permisos</span><i>→</i><span>Ejecutar</span><i>→</i><span>tool_result</span><i>↺</i></div>

<div class="widget" data-widget="agentloop"></div>

<h2>Paso 1 · Herramientas con límites</h2>
<p>Tres capacidades bastan: leer, escribir y ejecutar. Lo importante no es la herramienta sino sus <b>límites</b>: el agente nunca debe salir del directorio del proyecto ni ejecutar cualquier cosa.</p>
<pre data-lang="python"><code>import pathlib, subprocess, shlex

ROOT = pathlib.Path(".").resolve()
ALLOWED_CMDS = {"pytest", "npm", "pnpm", "ruff", "git", "ls", "cat", "grep"}   # lista blanca
BLOCKED_GIT = {"push", "reset", "clean", "checkout"}                          # subcomandos peligrosos

def _safe(path: str) -> pathlib.Path:
    p = (ROOT / path).resolve()
    if ROOT not in p.parents and p != ROOT:
        raise PermissionError("Ruta fuera del proyecto: " + path)
    return p

def read_file(path: str) -> str:
    text = _safe(path).read_text(encoding="utf-8", errors="replace")
    return text[:20000] + ("\n...[truncado]" if len(text) > 20000 else "")

def write_file(path: str, content: str) -> str:
    p = _safe(path); p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(content, encoding="utf-8")
    return "OK: escrito " + path + " (" + str(len(content)) + " bytes)"

def run_command(command: str) -> str:
    parts = shlex.split(command)
    if not parts or parts[0] not in ALLOWED_CMDS:
        return "DENEGADO: comando no permitido. Permitidos: " + ", ".join(sorted(ALLOWED_CMDS))
    if parts[0] == "git" and len(parts) > 1 and parts[1] in BLOCKED_GIT:
        return "DENEGADO: subcomando git bloqueado."
    r = subprocess.run(parts, cwd=ROOT, capture_output=True, text=True, timeout=120)
    out = (r.stdout + r.stderr)[-8000:]            # solo la cola: ahí suelen estar los errores
    return "exit=" + str(r.returncode) + "\n" + out</code></pre>

<h2>Paso 2 · Describir las tools al modelo</h2>
<pre data-lang="python"><code>TOOLS = [
  {"name": "read_file",
   "description": "Lee un archivo del proyecto. Úsalo antes de editar. Ruta relativa a la raíz.",
   "input_schema": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]}},
  {"name": "write_file",
   "description": "Escribe el contenido COMPLETO de un archivo (lo reemplaza). Lee el archivo antes.",
   "input_schema": {"type": "object",
                    "properties": {"path": {"type": "string"}, "content": {"type": "string"}},
                    "required": ["path", "content"]}},
  {"name": "run_command",
   "description": "Ejecuta un comando permitido (tests, lint, ls, grep, git de lectura). Devuelve exit code y salida.",
   "input_schema": {"type": "object", "properties": {"command": {"type": "string"}}, "required": ["command"]}},
]
DISPATCH = {"read_file": read_file, "write_file": write_file, "run_command": run_command}</code></pre>

<h2>Paso 3 · El loop</h2>
<pre data-lang="python"><code>import anthropic
client = anthropic.Anthropic()
MODEL = "MODEL_ID"
MAX_STEPS = 25

SYSTEM = """Eres un agente de desarrollo trabajando en el repo actual.
Método: 1) explora (ls, grep, read_file) antes de cambiar; 2) cambios mínimos;
3) verifica SIEMPRE ejecutando los tests; 4) si algo falla, lee el error y corrige.
No inventes rutas ni APIs: confírmalas leyendo. Si no puedes avanzar, explica por qué y detente.
Al terminar, resume qué cambiaste y cómo lo verificaste."""

def confirm(name, args):                        # punto de control humano para escrituras
    if name != "write_file":
        return True
    print("\n[PERMISO] write_file ->", args["path"], "(" + str(len(args["content"])) + " bytes)")
    return input("¿Permitir? [s/N] ").strip().lower() == "s"

def run_agent(task: str):
    messages = [{"role": "user", "content": task}]
    for step in range(MAX_STEPS):
        resp = client.messages.create(model=MODEL, max_tokens=4096, system=SYSTEM,
                                      tools=TOOLS, messages=messages)
        messages.append({"role": "assistant", "content": resp.content})
        print("[paso", step + 1, "] tokens:", resp.usage.input_tokens, "in /", resp.usage.output_tokens, "out")

        if resp.stop_reason != "tool_use":       # el modelo terminó
            return "".join(b.text for b in resp.content if b.type == "text")

        results = []
        for block in resp.content:
            if block.type != "tool_use":
                continue
            if not confirm(block.name, block.input):
                out = "El usuario denegó esta acción. Propón otra alternativa."
            else:
                try:
                    out = DISPATCH[block.name](**block.input)
                except Exception as e:           # los errores vuelven al modelo, no rompen el loop
                    out = "ERROR: " + str(e)
            print("  tool:", block.name, str(block.input)[:80])
            results.append({"type": "tool_result", "tool_use_id": block.id, "content": out})
        messages.append({"role": "user", "content": results})
    return "Detenido: se alcanzó el máximo de pasos (" + str(MAX_STEPS) + ")."

if __name__ == "__main__":
    print(run_agent(input("Tarea: ")))</code></pre>
<p>Pruébalo en un repo de práctica: <code>"El test tests/test_cart.py falla. Encuentra la causa y arréglala."</code></p>

<h2>Lo que acabas de implementar (y su nombre en las herramientas reales)</h2>
<table>
<tr><th>Tu código</th><th>En Claude Code / Codex / OpenCode</th></tr>
<tr><td><code>TOOLS</code> + <code>DISPATCH</code></td><td>Tools integradas (Read, Edit, Bash, Grep…)</td></tr>
<tr><td><code>confirm()</code> / lista blanca</td><td>Sistema de permisos y sandbox</td></tr>
<tr><td><code>SYSTEM</code></td><td>System prompt + CLAUDE.md / AGENTS.md</td></tr>
<tr><td><code>MAX_STEPS</code></td><td>Límites de turnos / presupuesto</td></tr>
<tr><td>el array <code>messages</code></td><td>Contexto de la sesión (y compactación)</td></tr>
<tr><td>(no lo tienes aún)</td><td>Hooks, skills, subagentes, MCP, plan mode, checkpoints</td></tr>
</table>

<h2>Mejoras que convierten el juguete en herramienta</h2>
<ol class="steps">
  <li><b>Edición por reemplazo, no por archivo completo</b>Una tool <code>edit_file(path, old, new)</code> que falla si <code>old</code> no es único. Menos tokens, menos riesgo de borrar código por accidente.</li>
  <li><b>Búsqueda</b><code>grep</code> y <code>glob</code> como tools propias con resultados acotados: el agente encuentra sin leer todo el repo.</li>
  <li><b>Gestión de contexto</b>Truncar salidas largas (ya lo hicimos), y <b>compactar</b>: cuando <code>messages</code> supere un umbral, pedir al modelo un resumen del progreso y reemplazar el historial viejo.</li>
  <li><b>Prompt caching</b>El system prompt y las tools son idénticos en cada vuelta: cachéalos (módulo 3).</li>
  <li><b>Plan mode</b>Primera fase solo con tools de lectura; el usuario aprueba el plan; segunda fase con escritura.</li>
  <li><b>Paralelismo</b>Si el modelo pide varias tools de lectura a la vez, ejecútalas en paralelo.</li>
  <li><b>Trazas</b>Guarda cada paso en JSONL (mensaje, tool, args, resultado, tokens, ms). Sin trazas no puedes depurar ni hacer evals (módulos 24 y 28).</li>
  <li><b>Aislamiento</b>Ejecuta en contenedor/worktree desechable, sin credenciales ni red salvo lo necesario.</li>
</ol>
<pre data-lang="python"><code># Compactación simple del historial (esqueleto)
def compact(messages, keep_last=6):
    if len(messages) &lt;= keep_last + 1:
        return messages
    viejo = messages[1:-keep_last]
    resumen = client.messages.create(
        model=MODEL, max_tokens=800,
        messages=[{"role": "user", "content":
          "Resume en viñetas: objetivo, qué se hizo, archivos tocados, decisiones, pendientes y errores abiertos.\n\n"
          + str(viejo)}]).content[0].text
    return [messages[0], {"role": "user", "content": "Resumen del trabajo previo:\n" + resumen}] + messages[-keep_last:]</code></pre>

<h2>¿SDK de agentes o framework?</h2>
<table>
<tr><th>Opción</th><th>Úsala cuando</th><th>Contra</th></tr>
<tr><td><b>Tu propio loop</b> (este módulo)</td><td>Quieres control total, entender o tienes necesidades muy específicas</td><td>Reimplementas permisos, compactación, reintentos</td></tr>
<tr><td><b>SDK de agentes del proveedor</b> (p. ej. Claude Agent SDK, OpenAI Agents SDK)</td><td>Quieres el motor de un agente de código listo, con tools y permisos, dentro de tu app</td><td>Acopla al proveedor; confirma la API vigente</td></tr>
<tr><td><b>Framework de orquestación</b> (LangGraph, etc.)</td><td>Flujos con estado, ramas, reintentos y persistencia complejos</td><td>Abstracciones extra que depurar</td></tr>
<tr><td><b>Agente existente en modo headless</b> (<code>claude -p</code>, <code>codex exec</code>)</td><td>Automatizar tareas en CI sin construir nada</td><td>Menos control fino</td></tr>
</table>
<div class="callout tip"><b class="t">Consejo</b><p>Empieza con tu loop para aprender, usa el agente existente en headless para automatizar, y llega a SDKs/frameworks solo cuando medidamente los necesites.</p></div>

<h2>Cómo falla tu agente (y qué hacer)</h2>
<table>
<tr><th>Fallo</th><th>Causa</th><th>Mitigación</th></tr>
<tr><td>Bucle infinito leyendo el mismo archivo</td><td>No registra lo ya visto</td><td>MAX_STEPS, detectar repeticiones, notas de progreso</td></tr>
<tr><td>Sobrescribe archivo con contenido parcial</td><td>write_file completo con contexto truncado</td><td>edit_file por reemplazo único; leer antes de escribir</td></tr>
<tr><td>"Todo listo" sin correr tests</td><td>No se exige verificación</td><td>Instrucción + hook/validación final obligatoria</td></tr>
<tr><td>Costo se dispara</td><td>Salidas enormes en contexto</td><td>Truncado, compactación, presupuesto de tokens por tarea</td></tr>
<tr><td>Ejecuta algo peligroso</td><td>Permisos laxos / inyección en un archivo</td><td>Lista blanca, aislamiento, sin secretos (módulo 29)</td></tr>
</table>

<div class="lab"><h4>Laboratorio · Tu agente en 3 iteraciones</h4>
<p><b>V1:</b> copia el código, ejecútalo en un repo de juguete con un test roto y observa los pasos. <b>V2:</b> añade <code>edit_file</code> por reemplazo y <code>grep</code>; mide pasos y tokens antes/después. <b>V3:</b> añade trazas JSONL y un tope de costo por tarea. Después compara tu agente con Claude Code/Codex en la misma tarea y lista tres diferencias de comportamiento que puedas explicar por lo que acabas de construir.</p></div>
`,
quiz: [
  {q:'El núcleo de un agente de código es:', o:['Una interfaz bonita','Modelo + loop + herramientas + permisos + gestión de contexto','Un modelo con temperature 2','Solo un system prompt largo'], a:1, w:'Todo lo demás (skills, MCP, subagentes, hooks) son capas sobre ese núcleo.'},
  {q:'¿Por qué los errores de una tool se devuelven al modelo como tool_result en vez de lanzar excepción?', o:['Por estética','Para que el modelo lea el error y se autocorrija dentro del loop','Para ahorrar tokens','No importa'], a:1, w:'El error es información útil: es lo que permite iterar hasta que el test pase.'},
  {q:'¿Qué evita que el agente salga del proyecto o ejecute cualquier cosa?', o:['El prompt "sé bueno"','Validación de rutas, lista blanca de comandos y confirmaciones en el código del harness','La temperatura baja','Nada'], a:1, w:'Los límites se imponen en código determinista, no pidiéndolos amablemente al modelo.'},
  {q:'Para evitar costos desbocados en un agente propio:', o:['Aumentar max_tokens','Truncar salidas, compactar el historial y fijar tope de pasos/tokens por tarea','Quitar las herramientas','Usar siempre el modelo más grande'], a:1, w:'Control de contexto y presupuesto explícito mantienen el costo predecible.'}
]
});
