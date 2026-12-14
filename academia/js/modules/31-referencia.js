(window.COURSE = window.COURSE || []).push({
id: 'referencia', part: 'Referencia', title: 'Chuletas: comandos, plantillas y checklists', min: 15, level: 'Referencia', isNew: true,
html: String.raw`
<p class="lead">Una página para tener abierta mientras trabajas. Los flags y rutas evolucionan: confirma con <code>--help</code> y la documentación oficial de tu versión.</p>

<h2>Comandos esenciales por herramienta</h2>
<table>
<tr><th>Acción</th><th>Claude Code</th><th>Codex CLI</th><th>OpenCode</th></tr>
<tr><td>Iniciar sesión interactiva</td><td><code>claude</code></td><td><code>codex</code></td><td><code>opencode</code></td></tr>
<tr><td>Prompt inicial</td><td><code>claude "tarea"</code></td><td><code>codex "tarea"</code></td><td><code>opencode</code> y escribir</td></tr>
<tr><td>No interactivo (CI/scripts)</td><td><code>claude -p "tarea"</code></td><td><code>codex exec "tarea"</code></td><td><code>opencode run "tarea"</code></td></tr>
<tr><td>Retomar sesión</td><td><code>claude --continue</code> / <code>--resume</code></td><td><code>codex resume</code></td><td>desde el selector de sesiones</td></tr>
<tr><td>Limpiar contexto</td><td><code>/clear</code></td><td><code>/new</code></td><td><code>/new</code></td></tr>
<tr><td>Compactar</td><td><code>/compact</code></td><td><code>/compact</code></td><td><code>/compact</code></td></tr>
<tr><td>Ver comandos</td><td><code>/help</code></td><td><code>/</code></td><td><code>/help</code></td></tr>
<tr><td>Añadir MCP</td><td><code>claude mcp add</code></td><td>editar config.toml</td><td>editar opencode.json</td></tr>
<tr><td>Generar reglas del repo</td><td><code>/init</code></td><td><code>/init</code></td><td><code>/init</code></td></tr>
</table>
<p>Esta tabla es orientativa; los nombres exactos cambian entre versiones. Verifica con <code>--help</code> y <code>/help</code>.</p>

<h2>Archivos de configuración</h2>
<table>
<tr><th>Archivo</th><th>Propósito</th></tr>
<tr><td><code>AGENTS.md</code></td><td>Reglas del repo (portable entre herramientas)</td></tr>
<tr><td><code>CLAUDE.md</code></td><td>Reglas para Claude Code (puede importar <code>@AGENTS.md</code>)</td></tr>
<tr><td><code>.claude/settings.json</code></td><td>Permisos, hooks, variables (versionado)</td></tr>
<tr><td><code>.claude/settings.local.json</code></td><td>Preferencias personales (no versionar)</td></tr>
<tr><td><code>.claude/commands/*.md</code></td><td>Slash commands</td></tr>
<tr><td><code>.claude/agents/*.md</code></td><td>Subagentes</td></tr>
<tr><td><code>.claude/skills/*/SKILL.md</code></td><td>Skills</td></tr>
<tr><td><code>.mcp.json</code></td><td>Servidores MCP del proyecto</td></tr>
<tr><td><code>~/.codex/config.toml</code></td><td>Configuración de Codex</td></tr>
<tr><td><code>opencode.json</code></td><td>Configuración de OpenCode</td></tr>
</table>

<h2>Plantilla: AGENTS.md</h2>
<pre data-lang="markdown"><code># [Proyecto]
Una línea: qué es y para quién.

## Comandos
- Instalar: ...
- Tests (todos / uno): ...
- Lint + tipos: ...
- Dev: ...

## Arquitectura (10 líneas máx.)
- ...

## Convenciones
- ...

## Límites
- NO tocar: ...
- Nunca: commitear secretos, usar force push, saltar tests.
- Hecho cuando: lint, tipos y tests en verde.</code></pre>

<h2>Plantilla: prompt de tarea</h2>
<pre data-lang="prompt"><code>OBJETIVO: [resultado observable]
CONTEXTO: [rutas, referencias, patrón a imitar]
RESTRICCIONES: [qué no cambiar, dependencias, estilo]
HECHO CUANDO: [comandos de verificación + comportamiento]
REPORTE: [formato; preguntar si hay ambigüedad]</code></pre>

<h2>Plantilla: ADR (decisión de arquitectura)</h2>
<pre data-lang="markdown"><code># ADR-NNN: [Título]
- Estado: propuesto | aceptado | reemplazado
- Contexto: [problema y restricciones]
- Opciones: A) ... B) ... C) ...
- Decisión: [elegida y por qué]
- Consecuencias: [positivas, negativas, qué cambiaría la decisión]</code></pre>

<h2>Checklists</h2>
<h3>Antes de dejar trabajar a un agente</h3>
<ul>
  <li>☐ Rama o worktree propio (no main).</li>
  <li>☐ Criterio de éxito verificable y comando para comprobarlo.</li>
  <li>☐ Permisos acotados; secretos fuera del alcance.</li>
  <li>☐ Plan aprobado si el cambio es mediano o grande.</li>
  <li>☐ Tope de pasos/costo si es autónomo.</li>
</ul>
<h3>Antes de aceptar su trabajo</h3>
<ul>
  <li>☐ Leí el diff completo.</li>
  <li>☐ Los tests relevantes pasan <b>y</b> cubren el cambio.</li>
  <li>☐ No hay cambios no relacionados ni dependencias nuevas sin motivo.</li>
  <li>☐ Sin secretos, datos personales ni URLs internas expuestas.</li>
  <li>☐ Puedo explicar el cambio sin mirar el código.</li>
</ul>
<h3>Antes de publicar un agente o skill al equipo</h3>
<ul>
  <li>☐ Dueño asignado y documentación mínima.</li>
  <li>☐ Casos de prueba (debe/ no debe activarse).</li>
  <li>☐ Evals en CI con casos de fallo conocidos.</li>
  <li>☐ Revisión de seguridad: permisos, datos, inyección.</li>
  <li>☐ Métrica de éxito y de costo.</li>
</ul>

<h2>Solución rápida de problemas</h2>
<table>
<tr><th>Síntoma</th><th>Causa probable</th><th>Qué hacer</th></tr>
<tr><td>Ignora mis reglas</td><td>Reglas largas, contradictorias o enterradas</td><td>Acorta AGENTS.md; mueve lo crítico a hooks</td></tr>
<tr><td>Se "olvida" de lo anterior</td><td>Contexto lleno o compactado</td><td>Decisiones en NOTES.md; sesiones más cortas</td></tr>
<tr><td>Inventa funciones o paquetes</td><td>No leyó el código/doc</td><td>Pide leer antes; da la doc; exige citar archivo:línea</td></tr>
<tr><td>Cambia cosas no pedidas</td><td>Alcance difuso</td><td>Lista de archivos permitidos; diffs pequeños</td></tr>
<tr><td>Se queda en bucle</td><td>Sin criterio de parada</td><td>Máx. intentos y escalado a humano</td></tr>
<tr><td>Costo alto</td><td>Contexto grande, muchas vueltas, MCP pesados</td><td>/compact, desactivar MCP, modelo menor para tareas simples</td></tr>
<tr><td>Skill no se activa</td><td>Descripción pobre</td><td>Reescribe la description con palabras del usuario</td></tr>
</table>

<h2>Lecturas y recursos recomendados</h2>
<ul>
  <li>Documentación oficial de Claude Code, Codex CLI y OpenCode (siempre la fuente de verdad para flags y configuración).</li>
  <li>Especificación y guías de Model Context Protocol (modelcontextprotocol.io).</li>
  <li>Guías del proveedor sobre prompting, tool use, prompt caching y evaluación.</li>
  <li>Artículos de ingeniería sobre construcción de agentes eficaces (patrones de workflows y agentes).</li>
  <li>OWASP Top 10 para aplicaciones con LLM (riesgos de seguridad específicos).</li>
</ul>
`,
quiz: []
});
