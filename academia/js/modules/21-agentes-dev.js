(window.COURSE = window.COURSE || []).push({
id: 'agentes-dev', part: '5 · Agentes', title: 'Crear agentes para desarrollo de software', min: 50, level: 'Avanzado',
html: String.raw`
<p class="lead">De usar agentes a <b>diseñar el sistema de desarrollo</b> en el que trabajan: flujo, roles, verificación y automatización.</p>

<h2>1. El flujo base: Spec → Plan → Implementar → Verificar → Revisar</h2>
<div class="flow"><span>Especificar</span><i>→</i><span>Planificar</span><i>→</i><span>Implementar por pasos</span><i>→</i><span>Verificar (tests/lint/build)</span><i>→</i><span>Revisar diff</span><i>→</i><span>PR</span></div>
<ol>
  <li><b>Especificar</b>: objetivo, alcance, criterios de aceptación. Puedes pedir al agente que te <i>entreviste</i> y escriba la spec en <code>SPEC.md</code>.</li>
  <li><b>Planificar</b> (plan mode): pasos pequeños, archivos afectados, riesgos. Tú apruebas.</li>
  <li><b>Implementar</b>: un paso, un commit. Tests primero cuando sea posible.</li>
  <li><b>Verificar</b>: el agente corre la batería y muestra la salida.</li>
  <li><b>Revisar</b>: otro agente/contexto limpio revisa el diff; luego tú.</li>
</ol>
<pre data-lang="prompt"><code>Quiero [feature]. Antes de escribir código, entrevístame con las
preguntas necesarias (casos borde, errores, compatibilidad, rendimiento).
Cuando tengamos claridad, escribe SPEC.md con objetivo, alcance,
fuera de alcance y criterios de aceptación verificables.</code></pre>

<h2>2. TDD con agentes: el patrón más fiable</h2>
<ol>
  <li>Pide tests que <b>fallen</b> y expresen el comportamiento deseado. Revísalos tú.</li>
  <li>Confirma que fallan (ejecútalos).</li>
  <li>"Implementa hasta que pasen. No modifiques los tests."</li>
  <li>Refactoriza con los tests como red de seguridad.</li>
</ol>
<div class="callout"><b class="t">Por qué funciona</b><p>Los tests convierten una petición ambigua en un objetivo verificable y le dan al agente <b>feedback objetivo</b> en cada iteración del loop.</p></div>

<h2>3. Roles: subagentes especializados</h2>
<p>Separa responsabilidades y contextos. Cada subagente tiene un prompt corto, herramientas mínimas y un formato de salida definido.</p>
<table>
<tr><th>Rol</th><th>Herramientas</th><th>Salida</th></tr>
<tr><td><b>Explorador</b></td><td>Solo lectura (grep, read)</td><td>Mapa de archivos y funciones relevantes</td></tr>
<tr><td><b>Planificador</b></td><td>Solo lectura</td><td>Plan por pasos con riesgos</td></tr>
<tr><td><b>Implementador</b></td><td>Leer, editar, tests</td><td>Cambios + evidencia de tests</td></tr>
<tr><td><b>Test-writer</b></td><td>Leer, editar tests, ejecutar</td><td>Tests nuevos pasando</td></tr>
<tr><td><b>Revisor</b></td><td>Solo lectura + git diff</td><td>Hallazgos con severidad</td></tr>
<tr><td><b>Seguridad</b></td><td>Solo lectura</td><td>Vulnerabilidades y fixes</td></tr>
</table>
<pre data-lang="markdown"><code>---
name: code-reviewer
description: Revisa cambios de código antes de un PR. Úsalo después de implementar y antes de abrir el PR.
tools: Read, Grep, Glob, Bash
---
Eres un revisor senior independiente: NO viste cómo se escribió el código.
1. Ejecuta git diff main...HEAD y lee los archivos completos tocados.
2. Busca: bugs, casos borde, concurrencia, seguridad, rendimiento, falta de tests.
3. Ignora estilo que el linter cubre.
Salida: lista "archivo:línea · severidad (alta/media/baja) · problema · fix".
Si no hay problemas serios, dilo claramente. No modifiques archivos.</code></pre>
<p>El revisor independiente (contexto limpio) detecta cosas que el implementador, "casado" con su solución, no ve.</p>

<h2>4. Paralelismo con worktrees</h2>
<pre data-lang="bash"><code>git worktree add ../feat-a -b feat-a
git worktree add ../feat-b -b feat-b
# Un agente por carpeta. Tú revisas y mergeas por separado.</code></pre>
<p>Ideal para tareas independientes. Limita a 2–4 en paralelo: tu capacidad de <b>revisar</b> es el cuello de botella real.</p>

<h2>5. Agentes en CI (automatización)</h2>
<div class="grid2">
  <div class="card"><h4>Revisión de PR</h4><p>En cada PR, un agente en modo no interactivo comenta hallazgos. Sin permisos de escritura sobre main.</p></div>
  <div class="card"><h4>Triage de issues</h4><p>Clasifica, etiqueta, pide datos faltantes y propone reproducción.</p></div>
  <div class="card"><h4>Arreglo de CI roto</h4><p>Lee el log de fallo, propone un PR con el fix; humano aprueba.</p></div>
  <div class="card"><h4>Mantenimiento</h4><p>Actualizaciones de dependencias, migraciones mecánicas, changelogs.</p></div>
</div>
<pre data-lang="yaml"><code># .github/workflows/ai-review.yml  (esquema conceptual)
on: pull_request
jobs:
  review:
    runs-on: ubuntu-latest
    permissions: { contents: read, pull-requests: write }   # mínimo privilegio
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - run: |
          git diff origin/main...HEAD &gt; diff.patch
          # invoca tu agente en modo no interactivo con el diff y publica el comentario
          ./scripts/ai-review.sh diff.patch</code></pre>

<h2>6. Construir tu propio agente de desarrollo</h2>
<p>Dos caminos:</p>
<ul>
  <li><b>Reutilizar un agente existente por SDK</b>: librerías que exponen el loop, herramientas y permisos de una herramienta como Claude Code para integrarlo en tu app/CI (consulta el Agent SDK del proveedor).</li>
  <li><b>Escribir tu loop</b> sobre la API (módulos 16 y 22) cuando necesitas control total.</li>
</ul>
<pre data-lang="python"><code># Agente de desarrollo mínimo con guardas de seguridad
import subprocess, pathlib, anthropic

ROOT = pathlib.Path("./repo").resolve()
PERMITIDOS = {"pytest", "ruff", "git diff", "git status"}

def seguro(ruta: str) -&gt; pathlib.Path:
    p = (ROOT / ruta).resolve()
    if ROOT not in p.parents and p != ROOT:
        raise ValueError("ruta fuera del repo")
    return p

def leer_archivo(ruta: str) -&gt; str:
    return seguro(ruta).read_text()[:20000]       # acota salida

def escribir_archivo(ruta: str, contenido: str) -&gt; str:
    seguro(ruta).write_text(contenido); return "ok"

def ejecutar(cmd: str) -&gt; str:
    if not any(cmd.startswith(c) for c in PERMITIDOS):
        return f"comando no permitido: {cmd}"
    r = subprocess.run(cmd, shell=True, cwd=ROOT, capture_output=True, text=True, timeout=120)
    return (r.stdout + r.stderr)[-6000:]          # solo la cola de la salida

MAX_ITER = 20   # corta loops infinitos; registra cada llamada para auditar</code></pre>

<h2>7. Guardrails indispensables</h2>
<ul>
  <li><b>Alcance de archivos</b>: ruta raíz fija, sin salir del repo.</li>
  <li><b>Lista blanca de comandos</b>; nada de <code>rm -rf</code>, <code>curl | sh</code>, push a main.</li>
  <li><b>Sin secretos</b> en el entorno del agente; credenciales mínimas de corta vida.</li>
  <li><b>Límites</b>: iteraciones, tokens, tiempo, costo máximo por tarea.</li>
  <li><b>Todo por git</b>: trabaja en ramas; nunca directo a main.</li>
  <li><b>Humano en el loop</b> para merge, despliegue y acciones destructivas.</li>
</ul>

<h2>8. Qué delegar y qué no</h2>
<div class="grid2">
  <div class="card"><h4>✅ Delega con confianza</h4><ul><li>Boilerplate y CRUD</li><li>Tests y documentación</li><li>Migraciones mecánicas</li><li>Exploración y mapeo de código</li><li>Primer borrador de refactors con tests</li></ul></div>
  <div class="card"><h4>🧠 Mantén control humano</h4><ul><li>Decisiones de arquitectura</li><li>Código de seguridad y pagos</li><li>Migraciones de datos en producción</li><li>Cualquier cosa que no puedas revisar a fondo</li></ul></div>
</div>

<h2>9. Métricas de un buen sistema agéntico</h2>
<ul>
  <li>% de tareas resueltas sin intervención / con 1 intervención.</li>
  <li>Tasa de PRs aceptados sin cambios mayores.</li>
  <li>Tokens y costo por tarea; tiempo hasta el PR.</li>
  <li>Defectos que llegan a producción (no deben subir).</li>
</ul>

<div class="lab"><h4>Laboratorio 14 · Pipeline de feature con agentes</h4>
<p>Toma un ticket real pequeño. Ejecútalo con el flujo completo: entrevista → SPEC.md → plan → tests rojos → implementación → subagente revisor → PR. Registra cada intervención humana y qué cambio en el kit (AGENTS.md, skill, hook) la evitaría la próxima vez.</p></div>
`,
quiz: [
  {q:'¿Por qué el revisor debe correr en un contexto limpio?', o:['Para gastar menos','No comparte los sesgos del implementador y ve el código con ojos nuevos','Es obligatorio por ley','No importa'], a:1, w:'Independencia de contexto mejora la detección de errores.'},
  {q:'En TDD con agentes, la instrucción clave tras escribir los tests es:', o:['Reescribe los tests si fallan','Implementa hasta que pasen sin modificar los tests','Ignora los tests','Elimina los que fallen'], a:1, w:'Los tests son el objetivo verificable; no deben cambiar para "pasar".'},
  {q:'El cuello de botella real al usar muchos agentes en paralelo es:', o:['La CPU','Tu capacidad de revisar los resultados','La red','El teclado'], a:1, w:'Revisar bien es lo que limita cuánto paralelismo es útil.'},
  {q:'Un agente en CI debe tener:', o:['Permisos de admin','Permisos mínimos y sin escritura directa a main','Acceso a todos los secretos','Sin límites'], a:1, w:'Mínimo privilegio y humano para merge.'}
]
});
