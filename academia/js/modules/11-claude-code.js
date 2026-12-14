(window.COURSE = window.COURSE || []).push({
id: 'claude-code', part: '3 · Herramientas de desarrollo', title: 'Claude Code a fondo', min: 45, level: 'Intermedio',
html: String.raw`
<p class="lead">Un agente de terminal que trabaja en tu repo. Este módulo cubre el flujo diario, la configuración y las funciones de extensión. Confirma flags exactos en la documentación oficial: evolucionan.</p>

<h2>1. Flujo diario</h2>
<pre data-lang="bash"><code>cd mi-repo
claude                     # sesión interactiva
claude "explica el módulo de pagos"   # arranca con un prompt
claude -p "lista TODOs en src/"      # modo no interactivo (imprime y sale)
claude -c                  # continuar la última conversación
claude --resume            # elegir una conversación anterior</code></pre>

<h2>2. Comandos útiles dentro de la sesión</h2>
<table>
<tr><th>Comando</th><th>Para qué</th></tr>
<tr><td><code>/init</code></td><td>Genera un CLAUDE.md inicial analizando el repo (edítalo después).</td></tr>
<tr><td><code>/clear</code></td><td>Limpia el contexto: úsalo al cambiar de tarea.</td></tr>
<tr><td><code>/compact</code></td><td>Resume el historial; puedes dar instrucciones de qué conservar.</td></tr>
<tr><td><code>/model</code></td><td>Cambiar de modelo.</td></tr>
<tr><td><code>/permissions</code></td><td>Ver/editar reglas de permisos.</td></tr>
<tr><td><code>/mcp</code></td><td>Estado y autenticación de servidores MCP.</td></tr>
<tr><td><code>/agents</code></td><td>Gestionar subagentes.</td></tr>
<tr><td><code>/help</code></td><td>Lista todo lo disponible en tu versión.</td></tr>
</table>
<p>Atajos: <kbd>Shift</kbd>+<kbd>Tab</kbd> alterna modos (por ejemplo, plan mode); <kbd>Esc</kbd> interrumpe; <code>@archivo</code> adjunta un archivo al prompt; <code>!comando</code> ejecuta un comando de shell y añade su salida.</p>

<h2>3. Plan mode: pensar antes de tocar</h2>
<p>En plan mode el agente investiga y propone un plan <b>sin modificar archivos</b>. Revísalo, corrígelo y solo entonces autoriza la ejecución. Úsalo siempre que la tarea toque más de 2–3 archivos.</p>
<pre data-lang="prompt"><code>Quiero migrar el logger de winston a pino. Investiga dónde se usa,
propón un plan por fases con riesgos y cómo verificaremos cada fase.
No edites nada todavía.</code></pre>

<h2>4. Permisos</h2>
<p>Por defecto pide aprobación para acciones que modifican o ejecutan. Puedes definir reglas de allow/deny por herramienta y patrón en <code>.claude/settings.json</code>:</p>
<pre data-lang="json"><code>{
  "permissions": {
    "allow": ["Bash(npm run test:*)", "Bash(npm run lint)", "Bash(git diff:*)"],
    "deny":  ["Read(./.env)", "Read(./secrets/**)", "Bash(curl:*)"]
  }
}</code></pre>
<div class="callout bad"><b class="t">Evita saltarte los permisos</b><p>Los modos que desactivan toda aprobación solo deben usarse en entornos aislados (contenedor/VM sin credenciales ni acceso a producción). Nunca en tu laptop con tus llaves.</p></div>

<h2>5. CLAUDE.md</h2>
<p>Se carga automáticamente al iniciar. Hay niveles: global de usuario, raíz del proyecto, subcarpetas. Contenido y ejemplo en los módulos 13 y 14.</p>

<h2>6. Slash commands propios</h2>
<p>Archivos Markdown en <code>.claude/commands/</code> se convierten en comandos del equipo.</p>
<pre data-lang="markdown"><code>&lt;!-- .claude/commands/review.md --&gt;
---
description: Revisa los cambios actuales como revisor senior
---
Revisa el diff de la rama actual contra main (git diff main...HEAD).
Prioriza bugs, seguridad y casos borde. Formato: archivo:línea, severidad, fix.
Argumentos opcionales de foco: $ARGUMENTS</code></pre>
<p>Uso: <code>/review concurrencia</code></p>

<h2>7. Subagentes</h2>
<p>Archivos en <code>.claude/agents/</code> con frontmatter y un prompt de sistema propio. Corren en contexto separado y con herramientas limitadas.</p>
<pre data-lang="markdown"><code>---
name: test-writer
description: Escribe y ejecuta tests para código nuevo o modificado. Úsalo tras implementar una función.
tools: Read, Grep, Glob, Edit, Bash
---
Eres especialista en testing. Sigue las convenciones de tests/ del repo.
Escribe tests de casos normales, bordes y errores. Ejecútalos y corrige
los tests (no el código) hasta que pasen. Informa qué cubriste y qué no.</code></pre>

<h2>8. Hooks: automatización determinista</h2>
<p>Comandos de shell que se disparan en eventos (antes/después de usar una tool, al enviar un prompt, al terminar). A diferencia de un prompt, <b>siempre se ejecutan</b>.</p>
<pre data-lang="json"><code>{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "npx prettier --write \"$CLAUDE_FILE_PATHS\"" }] }
    ]
  }
}</code></pre>
<p>Casos típicos: formatear al editar, bloquear edición de archivos sensibles, correr linter, notificar al terminar, registrar telemetría. Los eventos y variables exactas dependen de la versión: consulta la doc de hooks.</p>

<h2>9. Skills y MCP</h2>
<p>Skills: conocimiento y procedimientos cargados bajo demanda (módulos 13–14). MCP: conexión a sistemas externos (módulo 17).</p>
<pre data-lang="bash"><code>claude mcp add github -- npx -y @modelcontextprotocol/server-github
claude mcp list</code></pre>

<h2>10. Modo no interactivo y CI</h2>
<pre data-lang="bash"><code>claude -p "Revisa este PR y lista bugs potenciales" --output-format json
git diff main...HEAD | claude -p "resume estos cambios para el changelog"</code></pre>
<p>Úsalo en pipelines con permisos mínimos y sin secretos innecesarios. Soporta ejecución en GitHub Actions mediante la integración oficial.</p>

<h2>11. Paralelismo con git worktrees</h2>
<pre data-lang="bash"><code>git worktree add ../app-feature-a -b feature-a
git worktree add ../app-fix-b -b fix-b
# abre una sesión de agente en cada carpeta: no se pisan archivos</code></pre>

<h2>12. Buenas prácticas probadas</h2>
<ul>
  <li><b>Explora → planifica → implementa → verifica</b>. Saltar a implementar es la causa #1 de retrabajo.</li>
  <li>Da <b>comandos de verificación</b> en CLAUDE.md (cómo correr tests, lint, build).</li>
  <li>Tareas pequeñas y commits frecuentes: es tu red de seguridad (git).</li>
  <li><code>/clear</code> entre tareas. Una sesión = un objetivo.</li>
  <li>Revisa el diff tú. Pregunta "¿por qué hiciste esto?" cuando algo no sea obvio.</li>
  <li>Si corriges lo mismo dos veces, escríbelo en CLAUDE.md o crea un hook.</li>
</ul>

<div class="lab"><h4>Laboratorio 7 · Configura tu repo</h4>
<p>En un repo real: (1) <code>/init</code> y recorta el CLAUDE.md a lo esencial, (2) permisos allow/deny, (3) un slash command <code>/review</code>, (4) un subagente <code>test-writer</code>, (5) un hook que formatee al editar. Implementa una feature pequeña usando todo.</p></div>
`,
quiz: [
  {q:'¿Cuándo usar plan mode?', o:['Nunca','Antes de tareas que tocan varios archivos, para revisar el plan sin editar','Solo para commits','Solo en CI'], a:1, w:'Permite corregir el rumbo antes de gastar tiempo en código incorrecto.'},
  {q:'Un hook se diferencia de una instrucción en CLAUDE.md porque:', o:['El hook es más largo','El hook se ejecuta siempre de forma determinista; la instrucción depende de que el modelo la siga','El hook es gratis','No se diferencian'], a:1, w:'Lo que "debe ocurrir siempre" va en hooks, no en prompts.'},
  {q:'Para ejecutar varios agentes en paralelo sin conflictos usas:', o:['El mismo directorio y rezar','git worktrees','Borrar node_modules','Un solo chat'], a:1, w:'Cada worktree es una copia de trabajo separada del mismo repo.'}
]
});
