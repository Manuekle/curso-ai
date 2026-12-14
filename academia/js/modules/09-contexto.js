(window.COURSE = window.COURSE || []).push({
id: 'contexto', part: '2 · Prompting y contexto', title: 'Context engineering: gestionar la ventana', min: 30, level: 'Intermedio',
html: String.raw`
<p class="lead">Con agentes, el prompt es solo una fracción. Lo que decide el éxito es <b>qué información entra a la ventana, cuándo y cómo</b>. A esa disciplina se le llama context engineering.</p>

<h2>Qué ocupa la ventana en una sesión de agente</h2>
<div class="flow"><span>System prompt de la herramienta</span><i>+</i><span>CLAUDE.md / AGENTS.md</span><i>+</i><span>Definiciones de tools (incl. MCP)</span><i>+</i><span>Historial</span><i>+</i><span>Archivos leídos</span><i>+</i><span>Salidas de comandos</span></div>
<p>Cada elemento compite por la atención del modelo y cuesta tokens en <b>cada vuelta</b>. Un MCP con 50 tools o un test que imprime 5.000 líneas pueden envenenar la sesión.</p>

<div class="widget" data-widget="ctxbudget"></div>

<h2>Principios</h2>
<ol>
  <li><b>El conjunto más pequeño de tokens de alta señal.</b> Ni de más ni de menos.</li>
  <li><b>Just-in-time.</b> En vez de pegar todo el repo, deja que el agente busque (grep, glob, leer) lo que necesita.</li>
  <li><b>Contexto estable primero, variable después.</b> Mejora el caché y la coherencia.</li>
  <li><b>Aísla con subagentes.</b> Una investigación ruidosa ocurre en un contexto aparte y vuelve solo el resumen.</li>
  <li><b>Persiste fuera de la ventana.</b> Notas, planes y TODOs en archivos para sobrevivir a compactaciones.</li>
  <li><b>Limpia.</b> Nueva tarea = nueva sesión (o comando de limpiar contexto).</li>
</ol>

<h2>Síntomas de contexto degradado</h2>
<ul>
  <li>El agente olvida reglas que le diste al inicio.</li>
  <li>Repite acciones o vuelve a un enfoque ya descartado.</li>
  <li>Se vuelve genérico o "perezoso".</li>
  <li>Cita archivos o funciones que no existen.</li>
</ul>
<div class="callout warn"><b class="t">Qué hacer</b><p>Compacta con instrucciones ("conserva decisiones, rutas de archivo y comandos de test"), o guarda el estado en un archivo y empieza sesión nueva leyéndolo.</p></div>

<h2>Técnicas</h2>
<h3>1. Archivo de contexto del proyecto</h3>
<p>Un <code>CLAUDE.md</code> / <code>AGENTS.md</code> corto en la raíz (módulos 13–14): comandos de build/test, arquitectura en 10 líneas, convenciones, "no hacer". Es el mayor ROI de todo el curso.</p>
<h3>2. Documento de plan persistente</h3>
<pre data-lang="markdown"><code># PLAN.md
## Objetivo
Migrar auth de sesiones a JWT.
## Decisiones
- Librería: jose. Expiración access: 15m.
## Hecho
- [x] Modelo RefreshToken + migración
## Pendiente
- [ ] Middleware verify
- [ ] Tests e2e login/refresh
## Comandos
npm test -- auth</code></pre>
<h3>3. Compactación guiada</h3>
<p>Resume el historial conservando lo que importa. Pide explícitamente qué preservar; el resumen genérico pierde decisiones clave.</p>
<h3>4. Delegar a subagentes</h3>
<p>"Investiga con un subagente dónde se calcula el IVA y devuélveme solo rutas y firmas." Tu contexto principal queda limpio.</p>
<h3>5. Salidas acotadas</h3>
<p>Filtra salidas de comandos: <code>npm test 2>&1 | tail -40</code>. Configura tests para modo silencioso. Evita volcar logs enteros.</p>
<h3>6. Orden y estructura</h3>
<p>Datos largos al inicio, la pregunta/tarea al final. Etiquetas para separar fuentes. Si hay varios documentos, identifícalos con nombre y fecha.</p>

<h2>Memoria a largo plazo</h2>
<table>
<tr><th>Tipo</th><th>Dónde vive</th><th>Ejemplo</th></tr>
<tr><td>Reglas del proyecto</td><td>AGENTS.md / CLAUDE.md</td><td>Comandos, convenciones</td></tr>
<tr><td>Reglas personales</td><td>Archivo global del usuario</td><td>Preferencias de estilo</td></tr>
<tr><td>Conocimiento de dominio</td><td>Skills / docs / RAG</td><td>Cómo se factura en tu empresa</td></tr>
<tr><td>Estado de tarea</td><td>PLAN.md / issues</td><td>Qué falta por hacer</td></tr>
</table>

<div class="lab"><h4>Laboratorio 5 · Higiene de contexto</h4>
<p>Haz la misma tarea mediana dos veces: (A) pegando muchos archivos y logs completos en un solo chat largo, (B) con un PLAN.md, búsqueda bajo demanda y salidas filtradas. Compara tokens consumidos, número de errores y tiempo.</p></div>
`,
quiz: [
  {q:'¿Qué significa "just-in-time" en contexto?', o:['Responder rápido','Cargar información cuando se necesita (buscando) en vez de volcar todo de antemano','Usar caché','Programar tareas'], a:1, w:'El agente explora y trae solo lo relevante.'},
  {q:'Para que una decisión sobreviva a la compactación debes:', o:['Esperar que el modelo la recuerde','Escribirla en un archivo (PLAN.md) o indicar explícitamente qué preservar','Repetirla en mayúsculas','Reiniciar el equipo'], a:1, w:'Persistencia explícita fuera de la ventana.'},
  {q:'Un subagente ayuda principalmente a:', o:['Hacer el modelo más listo','Aislar investigación ruidosa en un contexto aparte','Ahorrar licencias','Evitar usar tests'], a:1, w:'Devuelve solo el resumen y mantiene limpio el contexto principal.'}
]
});
