(window.COURSE = window.COURSE || []).push({
id: 'glosario', part: '1 · Fundamentos', title: 'Glosario completo de términos', min: 15, level: 'Referencia',
html: String.raw`
<p class="lead">Más de 90 términos para hablar el mismo idioma en el equipo. Filtra por categoría o busca. Vuelve aquí cuando aparezca una palabra nueva.</p>
<div class="widget" data-widget="glossary"></div>
<div class="callout tip"><b class="t">Cómo usarlo</b><p>Cuando un término no te quede claro, no lo memorices: explícaselo a un compañero con tus palabras y con un ejemplo de tu propio repo. Si no puedes, aún no lo entiendes.</p></div>
`,
quiz: [
  {q:'¿Qué diferencia a un workflow de un agente?', o:['El workflow usa más tokens','En el workflow el flujo lo define el código; en el agente el modelo decide los pasos','No hay diferencia','El agente no usa herramientas'], a:1, w:'Workflow = caminos predefinidos; agente = el LLM dirige dinámicamente el proceso.'},
  {q:'MCP conecta principalmente:', o:['Dos modelos entre sí','Un agente/modelo con herramientas y datos mediante servidores estándar','Tu laptop con internet','Git con GitHub'], a:1, w:'Model Context Protocol: estándar de integración herramientas/datos ↔ agente.'}
]
});
