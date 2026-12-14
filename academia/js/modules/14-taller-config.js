(window.COURSE = window.COURSE || []).push({
id: 'taller-config', part: '3 · Herramientas de desarrollo', title: 'Taller: skills, subagentes, comandos y hooks paso a paso', min: 50, level: 'Intermedio', isNew: true,
html: String.raw`
<p class="lead">Taller práctico. Construyes un <b>team-ai-kit</b> real: archivos completos y copiables para Claude Code, con su equivalente en Codex y OpenCode. Los nombres de campos y eventos evolucionan: contrasta con la documentación oficial de tu versión.</p>

<h2>Estructura del kit</h2>
<pre data-lang="text"><code>mi-repo/
├── AGENTS.md                      # reglas del repo (fuente de verdad portable)
├── CLAUDE.md                      # una línea: @AGENTS.md  (importa el anterior)
├── .mcp.json                      # servidores MCP del proyecto (compartidos)
└── .claude/
    ├── settings.json              # permisos + hooks (versionado)
    ├── settings.local.json        # tus overrides personales (en .gitignore)
    ├── commands/                  # slash commands del equipo
    │   ├── review.md
    │   └── pr.md
    ├── agents/                    # subagentes
    │   ├── explorer.md
    │   └── reviewer.md
    ├── skills/                    # skills (carga bajo demanda)
    │   └── nuevo-endpoint/
    │       ├── SKILL.md
    │       └── plantilla.test.ts
    └── hooks/
        ├── protect-files.sh
        └── format.sh</code></pre>
<div class="callout"><b class="t">Una sola fuente de verdad</b><p>Escribe las reglas en <code>AGENTS.md</code> y haz que <code>CLAUDE.md</code> solo diga <code>@AGENTS.md</code>. Así Claude Code, Codex y OpenCode leen lo mismo y no mantienes dos archivos.</p></div>

<h2>Paso 1 · Permisos (settings.json)</h2>
<p>Define qué puede hacer el agente sin preguntar y qué nunca. <b>Deny gana sobre allow.</b></p>
<pre data-lang="json"><code>{
  "permissions": {
    "allow": [
      "Bash(pnpm test:*)",
      "Bash(pnpm lint)",
      "Bash(pnpm typecheck)",
      "Bash(git diff:*)",
      "Bash(git status)",
      "Bash(git log:*)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)",
      "Bash(git push:*)",
      "Bash(rm -rf:*)",
      "Bash(curl:*)"
    ]
  }
}</code></pre>

<h2>Paso 2 · Comando propio: /review</h2>
<p>Un slash command es un Markdown cuyo contenido se envía como prompt. <code>$ARGUMENTS</code> recibe lo que escribas después del comando.</p>
<pre data-lang="markdown"><code>---
description: Revisa los cambios de la rama actual contra main
allowed-tools: Bash(git diff:*), Bash(git log:*), Read, Grep, Glob
---
Revisa el diff de la rama actual contra main. Foco extra: $ARGUMENTS

Prioriza correctitud, seguridad, concurrencia y mantenibilidad, en ese orden.
Para cada hallazgo: severidad, archivo:línea, por qué importa y arreglo sugerido.
No comentes estilo que ya cubre el linter. Si todo está bien, dilo en una línea.</code></pre>
<p>Uso: <code>/review seguridad en el nuevo endpoint de pagos</code></p>

<h2>Paso 3 · Subagentes: explorer y reviewer</h2>
<p>Un subagente tiene <b>contexto propio</b>, herramientas limitadas y un system prompt especializado. Devuelve al principal solo un resumen: protege la ventana principal.</p>
<pre data-lang="markdown"><code>---
name: explorer
description: Explora el código base para responder preguntas ("dónde se hace X", "qué llama a Y"). Úsalo antes de planear cambios que tocan varios módulos.
tools: Read, Grep, Glob
---
Eres un explorador de código de solo lectura. Responde con rutas y líneas exactas
(archivo:línea), un mapa breve del flujo y las dudas que no puedas confirmar.
Máximo 25 líneas. No propongas cambios; solo describe lo que existe.</code></pre>
<pre data-lang="markdown"><code>---
name: reviewer
description: Revisa cambios de código con ojos frescos. Úsalo al terminar una implementación y antes de abrir el PR.
tools: Read, Grep, Glob, Bash
---
Eres un revisor senior independiente. No viste cómo se escribió el código; juzga solo el diff.
1. Ejecuta git diff main...HEAD y los tests relevantes.
2. Busca: bugs, casos borde sin test, riesgos de seguridad, cambios no relacionados con el objetivo.
3. Devuelve hallazgos priorizados (bloqueante / importante / menor) con archivo:línea.
No edites archivos.</code></pre>
<p>Invócalos explícitamente ("usa el subagente reviewer") o deja que el principal los elija por su <code>description</code>.</p>

<h2>Paso 4 · Hooks: reglas que no dependen de la memoria del modelo</h2>
<p>Un hook es un comando que la herramienta ejecuta en un evento. Recibe un JSON por <b>stdin</b> (nombre de la herramienta, argumentos). Si sale con <b>código 2</b>, el evento se bloquea y el mensaje de <b>stderr</b> vuelve al agente como feedback.</p>
<pre data-lang="json"><code>{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Edit|Write|MultiEdit",
        "hooks": [{ "type": "command", "command": ".claude/hooks/protect-files.sh" }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write|MultiEdit",
        "hooks": [{ "type": "command", "command": ".claude/hooks/format.sh" }] }
    ]
  }
}</code></pre>
<pre data-lang="bash"><code>#!/usr/bin/env bash
# .claude/hooks/protect-files.sh — bloquea edición de archivos sensibles
input=$(cat)
file=$(echo "$input" | jq -r '.tool_input.file_path // empty')

case "$file" in
  *.env|*/.env.*|*/migrations/applied/*|*/package-lock.json)
    echo "Bloqueado: $file es un archivo protegido por política del repo. Pide permiso humano." >&2
    exit 2 ;;
esac
exit 0</code></pre>
<pre data-lang="bash"><code>#!/usr/bin/env bash
# .claude/hooks/format.sh — formatea lo que el agente acaba de editar
file=$(cat | jq -r '.tool_input.file_path // empty')
[ -n "$file" ] && [ -f "$file" ] && npx prettier --write "$file" >/dev/null 2>&1
exit 0</code></pre>
<div class="callout warn"><b class="t">Haz ejecutables los scripts</b><p><code>chmod +x .claude/hooks/*.sh</code>, y prueba cada hook a mano con un JSON de ejemplo: <code>echo '{"tool_input":{"file_path":".env"}}' | .claude/hooks/protect-files.sh; echo $?</code> debe imprimir 2.</p></div>

<h2>Paso 5 · Skill: nuevo-endpoint</h2>
<pre data-lang="markdown"><code>---
name: nuevo-endpoint
description: Crea un endpoint REST nuevo siguiendo las convenciones del repo (controlador fino, caso de uso, validación Zod, test de integración, OpenAPI). Úsalo cuando pidan añadir, crear o exponer un endpoint o ruta de API.
---
# Nuevo endpoint

1. Lee src/api/orders/ como referencia de estructura (no inventes otra).
2. Crea el esquema Zod de entrada/salida en src/api/<recurso>/schema.ts.
3. Implementa el caso de uso en src/domain/<recurso>/ sin I/O directo.
4. Controlador fino en src/api/<recurso>/handler.ts: valida, llama al caso de uso, mapea errores.
5. Copia plantilla.test.ts y adáptala: camino feliz, 400 por validación, 401/403, 404.
6. Actualiza openapi.yaml.
7. Ejecuta pnpm test, pnpm lint y pnpm typecheck. No des por terminado hasta que pasen.

## Trampas conocidas
- Los IDs son UUID v7; no uses autoincrement.
- Fechas siempre en UTC ISO-8601.</code></pre>
<div class="callout tip"><b class="t">Prueba la skill como un usuario</b><p>Escribe 5 frases distintas ("expón GET /clients", "necesito una ruta para…") y verifica que se active. Y 3 frases parecidas que <i>no</i> deben activarla. Si falla, mejora la <code>description</code>, no el cuerpo.</p></div>

<h2>Paso 6 · MCP del proyecto (.mcp.json)</h2>
<pre data-lang="json"><code>{
  "mcpServers": {
    "issues": {
      "command": "npx",
      "args": ["-y", "@tu-org/mcp-issues@1.4.2"],
      "env": { "TRACKER_URL": "https://tracker.interno" }
    }
  }
}</code></pre>
<p>Fija versiones, no pongas secretos en el archivo versionado (usa variables de entorno) y activa solo los servidores que el equipo necesita: cada uno consume contexto.</p>

<h2>Equivalencias en otras herramientas</h2>
<table>
<tr><th>Concepto</th><th>Claude Code</th><th>Codex CLI</th><th>OpenCode</th></tr>
<tr><td>Reglas del repo</td><td>CLAUDE.md (@AGENTS.md)</td><td>AGENTS.md</td><td>AGENTS.md</td></tr>
<tr><td>Config</td><td>.claude/settings.json</td><td>~/.codex/config.toml</td><td>opencode.json</td></tr>
<tr><td>Comandos propios</td><td>.claude/commands/*.md</td><td>prompts personalizados</td><td>commands/ y config</td></tr>
<tr><td>Subagentes</td><td>.claude/agents/*.md</td><td>perfiles / sesiones separadas</td><td>agents en config o Markdown</td></tr>
<tr><td>Skills</td><td>.claude/skills/</td><td>según versión (instrucciones en AGENTS.md)</td><td>según versión / plugins</td></tr>
<tr><td>Hooks</td><td>settings.json (hooks)</td><td>según versión; alternativa: git hooks y CI</td><td>plugins/eventos</td></tr>
<tr><td>MCP</td><td>.mcp.json / claude mcp add</td><td>[mcp_servers.x] en config.toml</td><td>"mcp" en opencode.json</td></tr>
</table>
<p>Cuando una herramienta no tiene hooks, mueve la garantía a <b>git hooks (pre-commit) y CI</b>: protegen igual, sea quien sea el agente.</p>

<h2>Paso 7 · Probar y mantener el kit</h2>
<ol class="steps">
  <li><b>Humo</b>Abre una sesión limpia y pregunta "¿qué skills, comandos y subagentes tienes disponibles?". Verifica que aparecen.</li>
  <li><b>Casos de prueba por pieza</b>Un prompt que debe activar cada skill, uno que no, y un intento de violar cada hook/permiso.</li>
  <li><b>Versiona</b>Todo en git, cambios por PR con revisión. <code>settings.local.json</code> en <code>.gitignore</code>.</li>
  <li><b>Mide</b>¿Se usan? Elimina skills que nadie invoca. Cada descripción cargada cuesta tokens en cada sesión.</li>
  <li><b>Evals</b>Cuando el kit crezca, automatiza las pruebas anteriores (módulo 28).</li>
</ol>

<div class="lab"><h4>Laboratorio · Tu team-ai-kit v1</h4>
<p>En un repo real: (1) AGENTS.md + CLAUDE.md con <code>@AGENTS.md</code>. (2) Permisos allow/deny. (3) Comando <code>/review</code>. (4) Subagentes <code>explorer</code> y <code>reviewer</code>. (5) Hook <code>protect-files</code> probado con el JSON de ejemplo. (6) Una skill de tu flujo real. Pide a un compañero que clone el repo y complete una tarea usando solo el kit; anota dónde se atascó y mejora.</p></div>
`,
quiz: [
  {q:'Un hook PreToolUse que quiere BLOQUEAR una acción debe:', o:['Imprimir en stdout y salir con 0','Salir con código 2 y explicar el motivo por stderr','Borrar el archivo','Reiniciar la sesión'], a:1, w:'Código 2 bloquea y devuelve stderr al agente como feedback para que corrija el rumbo.'},
  {q:'Un subagente se justifica sobre todo porque:', o:['Es más barato siempre','Tiene contexto aislado y herramientas limitadas, y devuelve solo un resumen','Tiene mejor modelo','No necesita prompt'], a:1, w:'Aísla el ruido de exploración/revisión y protege la ventana del agente principal.'},
  {q:'La parte más importante para que una skill se active bien es:', o:['El nombre de la carpeta','La description: qué hace y cuándo usarla con palabras del usuario','El tamaño del archivo','El orden de los pasos'], a:1, w:'El agente decide cargar la skill leyendo solo su descripción.'},
  {q:'Si tu herramienta no soporta hooks, la garantía determinista se mueve a:', o:['Un prompt más largo','Git hooks y CI','Nada, se confía en el modelo','El README'], a:1, w:'Pre-commit y CI aplican reglas igual, sin depender de la herramienta ni de la obediencia del modelo.'}
]
});
