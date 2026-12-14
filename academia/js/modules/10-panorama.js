(window.COURSE = window.COURSE || []).push({
id: 'panorama', part: '3 · Herramientas de desarrollo', title: 'Panorama: Claude Code, Codex, OpenCode y más', min: 25, level: 'Básico',
html: String.raw`
<p class="lead">Distintas herramientas, mismo patrón: un modelo + un loop + herramientas (leer, editar, ejecutar) + permisos. Entiende el patrón y cambiar de herramienta es trivial.</p>

<h2>Tres categorías</h2>
<div class="grid2">
  <div class="card"><h4>Chat</h4><p>Conversación web/app. Tú copias y pegas. Bueno para explorar, aprender, redactar.</p></div>
  <div class="card"><h4>Asistente de IDE</h4><p>Autocompletado y edición dentro del editor. Rápido para cambios pequeños.</p></div>
  <div class="card"><h4>Agente de código</h4><p>Lee el repo, planifica, edita varios archivos, ejecuta comandos y tests, itera. Es el foco de este curso.</p></div>
</div>

<h2>Los tres agentes de terminal que cubrimos</h2>
<table>
<tr><th></th><th>Claude Code</th><th>Codex CLI</th><th>OpenCode</th></tr>
<tr><td>Origen</td><td>Anthropic</td><td>OpenAI</td><td>Comunidad (open source)</td></tr>
<tr><td>Modelos</td><td>Claude</td><td>Modelos OpenAI (y otros proveedores configurables)</td><td>Agnóstico: muchos proveedores y modelos locales</td></tr>
<tr><td>Código</td><td>Producto de Anthropic</td><td>Open source</td><td>Open source</td></tr>
<tr><td>Instrucciones del proyecto</td><td>CLAUDE.md</td><td>AGENTS.md</td><td>AGENTS.md (también lee CLAUDE.md como alternativa)</td></tr>
<tr><td>Extensión</td><td>Skills, subagentes, hooks, slash commands, plugins, MCP</td><td>MCP, perfiles, prompts personalizados, AGENTS.md</td><td>Agentes propios, comandos, MCP, plugins</td></tr>
<tr><td>Config</td><td>.claude/settings.json, .mcp.json</td><td>~/.codex/config.toml</td><td>opencode.json</td></tr>
</table>
<div class="callout warn"><b class="t">Verifica antes de estandarizar</b><p>Esta tabla es un mapa conceptual. Las características exactas (flags, rutas, modelos soportados) cambian con las versiones. Contrasta con la documentación oficial de cada herramienta antes de fijar políticas del equipo.</p></div>

<h2>Conceptos comunes (aprende uno, usas todos)</h2>
<div class="flow"><span>Archivo de instrucciones</span><i>·</i><span>Herramientas built-in</span><i>·</i><span>Permisos / sandbox</span><i>·</i><span>MCP</span><i>·</i><span>Modo plan vs. ejecutar</span><i>·</i><span>Modo no interactivo</span></div>

<h2>Cómo elegir</h2>
<table>
<tr><th>Situación</th><th>Opción razonable</th></tr>
<tr><td>Quieres el flujo más integrado con skills/subagentes/hooks</td><td>Claude Code</td></tr>
<tr><td>Ya estás en el ecosistema OpenAI, o quieres un agente open source ligero</td><td>Codex CLI</td></tr>
<tr><td>Necesitas elegir/mezclar proveedores, modelos locales o evitar lock-in</td><td>OpenCode</td></tr>
<tr><td>Cambios pequeños mientras escribes</td><td>Asistente en IDE</td></tr>
<tr><td>Tareas largas en CI/automatización</td><td>Cualquiera en modo no interactivo + sandbox</td></tr>
</table>
<p>Recomendación del curso: <b>domina una a fondo</b> (con la que tu empresa tenga licencia) y aprende lo suficiente de las otras para no depender de ninguna. Mantén tus reglas en <code>AGENTS.md</code> y enlaza <code>CLAUDE.md</code> a él para portabilidad.</p>

<h2>Instalación (referencia; confirma en docs oficiales)</h2>
<pre data-lang="bash"><code># Claude Code
npm install -g @anthropic-ai/claude-code    # o el instalador nativo de la doc oficial
claude                                      # inicia sesión interactiva en el repo

# Codex CLI
npm install -g @openai/codex
codex

# OpenCode
npm install -g opencode-ai                  # u otros métodos de la doc oficial
opencode</code></pre>

<h2>Ciclo de trabajo con cualquier agente</h2>
<ol>
  <li><b>Explorar</b>: "lee X y explícame cómo funciona" (sin editar).</li>
  <li><b>Planear</b>: pide un plan y revísalo. Corrige antes de que escriba código.</li>
  <li><b>Implementar</b>: por pasos pequeños, con tests.</li>
  <li><b>Verificar</b>: tests, lint, build; revisa el diff tú.</li>
  <li><b>Commit</b>: mensajes claros; PR pequeño.</li>
</ol>

<div class="lab"><h4>Laboratorio 6 · Primera sesión</h4>
<p>Instala una de las herramientas. En un repo de prueba: (1) pídele un resumen de la arquitectura, (2) que proponga un plan para añadir un endpoint, (3) apruébalo e impleméntalo con tests. Anota dónde tuviste que intervenir.</p></div>
`,
quiz: [
  {q:'¿Qué tienen en común todos los agentes de código?', o:['El mismo modelo','Modelo + loop + herramientas + permisos','La misma empresa','Que son gratuitos'], a:1, w:'El patrón es el mismo aunque cambien proveedor y config.'},
  {q:'¿Qué archivo es más portable para instrucciones entre herramientas?', o:['.bashrc','AGENTS.md','package.json','README.md'], a:1, w:'AGENTS.md es un formato ampliamente adoptado; se puede enlazar desde CLAUDE.md.'}
]
});
