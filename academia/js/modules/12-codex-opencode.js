(window.COURSE = window.COURSE || []).push({
id: 'codex-opencode', part: '3 · Herramientas de desarrollo', title: 'Codex CLI y OpenCode', min: 30, level: 'Intermedio',
html: String.raw`
<p class="lead">Mismo patrón que Claude Code con otra configuración. Aquí lo esencial para ser productivo y poder cambiar de herramienta sin fricción.</p>
<div class="callout warn"><b class="t">Verifica contra la doc oficial</b><p>Los nombres de claves y flags de ambas herramientas cambian con frecuencia. Trata los ejemplos como plantilla conceptual.</p></div>

<h2>Codex CLI (OpenAI)</h2>
<h3>Uso básico</h3>
<pre data-lang="bash"><code>codex                              # sesión interactiva en el repo
codex "explica cómo funciona el módulo de auth"
codex exec "corre los tests y arregla los fallos"   # modo no interactivo</code></pre>

<h3>AGENTS.md</h3>
<p>Codex lee <code>AGENTS.md</code> (raíz del repo y subcarpetas, más uno global del usuario) como instrucciones persistentes. Es un formato abierto que otras herramientas también entienden.</p>

<h3>Aprobaciones y sandbox</h3>
<p>Codex separa dos ideas: <b>qué puede hacer</b> el agente (sandbox: solo lectura, escritura en el workspace, acceso completo) y <b>cuándo pide permiso</b> (política de aprobación). Empieza con la configuración más restrictiva que te permita trabajar.</p>

<h3>config.toml (concepto)</h3>
<pre data-lang="toml"><code># ~/.codex/config.toml
model = "el-modelo-que-uses"
approval_policy = "on-request"
sandbox_mode = "workspace-write"

[mcp_servers.github]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-github"]</code></pre>

<h2>OpenCode</h2>
<h3>Qué lo distingue</h3>
<ul>
  <li><b>Agnóstico de proveedor</b>: conectas el modelo que quieras (nube o local) con tus propias credenciales.</li>
  <li>Open source y extensible; interfaz de terminal (TUI) cuidada.</li>
  <li>Agentes con modos distintos (por ejemplo uno de <b>plan</b>, de solo análisis, y uno de <b>build</b>, que edita) y subagentes configurables.</li>
</ul>
<h3>Uso básico</h3>
<pre data-lang="bash"><code>opencode                 # abre la TUI en el directorio actual
# dentro: /init para generar AGENTS.md, /models para elegir modelo,
# /connect para configurar proveedor (según versión)</code></pre>

<h3>opencode.json (concepto)</h3>
<pre data-lang="json"><code>{
  "$schema": "https://opencode.ai/config.json",
  "model": "proveedor/modelo",
  "mcp": {
    "github": {
      "type": "local",
      "command": ["npx", "-y", "@modelcontextprotocol/server-github"],
      "enabled": true
    }
  }
}</code></pre>

<h2>Portabilidad: una sola fuente de verdad</h2>
<pre data-lang="bash"><code># Mantén las reglas en AGENTS.md y expónlas a las demás herramientas
ln -s AGENTS.md CLAUDE.md
# o en CLAUDE.md escribe simplemente:  @AGENTS.md  (importa el archivo)</code></pre>
<table>
<tr><th>Concepto</th><th>Claude Code</th><th>Codex CLI</th><th>OpenCode</th></tr>
<tr><td>Reglas del repo</td><td>CLAUDE.md</td><td>AGENTS.md</td><td>AGENTS.md</td></tr>
<tr><td>Config</td><td>settings.json</td><td>config.toml</td><td>opencode.json</td></tr>
<tr><td>MCP</td><td>.mcp.json / claude mcp</td><td>[mcp_servers.*]</td><td>"mcp": {…}</td></tr>
<tr><td>No interactivo</td><td>claude -p</td><td>codex exec</td><td>opencode run</td></tr>
<tr><td>Comandos propios</td><td>.claude/commands</td><td>prompts personalizados</td><td>comandos en config/carpeta</td></tr>
<tr><td>Agentes especializados</td><td>.claude/agents</td><td>perfiles / AGENTS.md</td><td>agentes en config/carpeta</td></tr>
</table>

<h2>Cuándo tiene sentido OpenCode</h2>
<ul>
  <li>Quieres comparar modelos sobre el mismo flujo sin cambiar de herramienta.</li>
  <li>Datos sensibles: ejecutar un modelo local o un endpoint empresarial propio.</li>
  <li>Reducir dependencia de un único proveedor.</li>
</ul>
<p>Contrapartida: más piezas que configurar tú mismo y, según el modelo, menor calidad agéntica. Mídelo con tus evals.</p>

<div class="lab"><h4>Laboratorio 8 · Misma tarea, tres agentes</h4>
<p>Elige una tarea acotada (p. ej. añadir validación a un endpoint + tests). Ejecútala con dos herramientas distintas partiendo del mismo AGENTS.md. Compara: calidad del diff, intervenciones necesarias, tokens/costo, tiempo. Documenta en una tabla.</p></div>
`,
quiz: [
  {q:'En Codex, "sandbox" y "aprobación" son:', o:['La misma cosa','Qué puede hacer el agente vs. cuándo pide permiso','Dos modelos','Solo para CI'], a:1, w:'Se configuran por separado: alcance técnico y política de confirmación.'},
  {q:'Para mantener reglas en un solo sitio entre herramientas:', o:['Copiar y pegar en cada una','Fuente única en AGENTS.md y enlazar/importar desde CLAUDE.md','No usar reglas','Usar solo un modelo'], a:1, w:'Evita divergencias entre archivos.'}
]
});
