(window.COURSE = window.COURSE || []).push({
id: 'prompt-agentes', part: '2 · Prompting y contexto', title: 'Prompts para agentes: specs, system prompts y criterios', min: 40, level: 'Intermedio', isNew: true,
html: String.raw`
<p class="lead">Con un chat, un mal prompt cuesta una respuesta mala. Con un agente, un mal prompt cuesta <b>20 minutos de trabajo autónomo en la dirección equivocada</b>. Aquí aprendes a escribir encargos para agentes: specs, instrucciones persistentes y criterios de éxito verificables.</p>

<h2>Chat vs. agente: qué cambia al escribir</h2>
<table>
<tr><th></th><th>Prompt de chat</th><th>Encargo a un agente</th></tr>
<tr><td>Duración</td><td>Una respuesta</td><td>Decenas de pasos autónomos</td></tr>
<tr><td>Contexto</td><td>Lo que pegas</td><td>Lo que el agente descubre leyendo el repo</td></tr>
<tr><td>Riesgo</td><td>Texto incorrecto</td><td>Archivos modificados, comandos ejecutados</td></tr>
<tr><td>Clave</td><td>Claridad de la pregunta</td><td><b>Criterio de éxito verificable + límites claros</b></td></tr>
</table>

<h2>El encargo en 5 partes (spec ligera)</h2>
<div class="flow"><span>Objetivo</span><i>→</i><span>Contexto y punteros</span><i>→</i><span>Restricciones</span><i>→</i><span>Hecho cuando…</span><i>→</i><span>Cómo reportar</span></div>
<pre data-lang="prompt"><code>OBJETIVO
Permitir que los usuarios exporten sus facturas a CSV desde /invoices.

CONTEXTO Y PUNTEROS
- Listado actual: src/api/invoices/list.ts (usa el patrón de paginación de src/api/orders/list.ts).
- Ya existe un helper de CSV en src/lib/csv.ts. No añadas dependencias.
- Referencia de permisos: src/auth/policies.ts (solo rol "finance" exporta).

RESTRICCIONES
- No cambiar el contrato de GET /invoices.
- Exportar en streaming (puede haber 100k filas); no cargar todo en memoria.
- Datos sensibles (taxId) enmascarados salvo rol "admin".

HECHO CUANDO
- pnpm test y pnpm typecheck pasan.
- Hay tests para: sin permisos (403), CSV vacío, 10k filas en streaming, enmascarado.
- Probaste a mano con el seed (pnpm seed) y pegas las primeras 3 líneas del CSV.

CÓMO REPORTAR
Resumen de 8 líneas máx: qué cambió, qué decisiones tomaste, qué NO hiciste y por qué.
Si algo es ambiguo, pregunta ANTES de implementar.</code></pre>

<h2>Spec-driven development: spec → plan → tareas → código</h2>
<p>Para cambios medianos o grandes, no pidas el código directamente. Haz que el agente (y tú) trabajen en <b>artefactos intermedios revisables</b>:</p>
<ol class="steps">
  <li><b>Spec (qué y por qué)</b>Problema, usuarios, comportamiento esperado, casos borde, fuera de alcance. La escribes tú o la co-escribes con el agente haciéndote preguntas.</li>
  <li><b>Plan técnico (cómo)</b>Archivos a tocar, enfoque, alternativas descartadas, riesgos, migraciones. Se revisa y se corrige <i>antes</i> de editar.</li>
  <li><b>Tareas pequeñas y verificables</b>Cada tarea con su criterio de aceptación y su test. Idealmente un commit por tarea.</li>
  <li><b>Implementación tarea a tarea</b>El agente ejecuta una tarea, corre la verificación, reporta. Tú revisas el diff.</li>
</ol>
<pre data-lang="prompt"><code>Vamos a trabajar en modo plan. NO edites archivos todavía.
1) Lee el código relacionado con [feature] y hazme las preguntas que necesites (máx. 7).
2) Con mis respuestas, escribe docs/specs/[feature].md con: problema, comportamiento,
   casos borde, fuera de alcance y criterios de aceptación como checklist.
3) Espera mi aprobación. Después propondrás el plan técnico y la lista de tareas.</code></pre>
<div class="callout tip"><b class="t">Guarda los specs en el repo</b><p>Un spec en <code>docs/specs/</code> sobrevive a la sesión, sirve de contexto para otra sesión y es la mejor descripción de PR. Es memoria externa (módulo 9).</p></div>

<h2>Criterios de éxito que un agente puede comprobar</h2>
<table>
<tr><th>Vago</th><th>Verificable</th></tr>
<tr><td>"Que funcione bien"</td><td>"pnpm test src/invoices pasa y la ruta responde 200 con el seed"</td></tr>
<tr><td>"Código limpio"</td><td>"pnpm lint sin warnings y sin funciones &gt; 40 líneas nuevas"</td></tr>
<tr><td>"Más rápido"</td><td>"p95 de /reports &lt; 300 ms en el benchmark scripts/bench.sh (hoy 900 ms)"</td></tr>
<tr><td>"Seguro"</td><td>"Un test intenta inyección en el parámetro q y recibe 400; sin secretos en logs"</td></tr>
<tr><td>"Arregla el bug"</td><td>"El test nuevo reproduce el bug (falla), luego pasa; toda la suite sigue verde"</td></tr>
</table>
<p>Si no puedes escribir cómo se verifica, el agente tampoco sabrá cuándo parar: parará "cuando le parezca bien".</p>

<h2>System prompts / instrucciones persistentes de un agente</h2>
<p>Al construir un agente propio (módulo 22) o un subagente (módulo 14), escribes un <b>system prompt</b>. Estructura recomendada:</p>
<pre data-lang="prompt"><code>ROL
Eres un revisor de seguridad de código para un backend Node/Postgres.

OBJETIVO
Encontrar vulnerabilidades explotables en el diff dado. Prioriza pocas, reales y accionables.

QUÉ HACES / QUÉ NO
- Lees archivos y ejecutas búsquedas con las herramientas disponibles.
- NO modificas archivos. NO ejecutas código del repo.
- Si no puedes confirmar un hallazgo leyendo el código, márcalo "no confirmado".

PROCESO
1. Identifica entradas no confiables y su recorrido hasta sinks (SQL, shell, fs, HTML).
2. Para cada candidato, verifica si hay validación/escape en el camino.
3. Reporta solo lo que sobrevive a la verificación.

FORMATO DE SALIDA (JSON)
{"hallazgos":[{"severidad":"alta|media|baja","archivo":"","linea":0,"descripcion":"","evidencia":"","arreglo":""}],"no_confirmados":[]}

SI ALGO FALLA
Si una herramienta devuelve error, reintenta una vez; si persiste, informa y continúa con el resto.</code></pre>

<h3>Principios para system prompts de agentes</h3>
<ul>
  <li><b>Explica el porqué</b> de las reglas importantes: el agente generaliza mejor ("no escribas en main porque el CI despliega solo desde ahí").</li>
  <li><b>Define el límite de autonomía</b>: qué decide solo, qué debe preguntar, qué nunca hace.</li>
  <li><b>Dale una salida de emergencia</b>: "si no estás seguro, pregunta / detente e informa". Sin ella inventa.</li>
  <li><b>Evita mayúsculas gritando</b> y listas de 40 NUNCA: diluyen lo importante. Pocas reglas, bien justificadas.</li>
  <li><b>Ejemplos de comportamiento ideal</b> (1–3) valen más que párrafos de descripción.</li>
  <li><b>Trátalo como código</b>: versionado, revisado, con evals (módulo 28). Cambiar una frase puede cambiar el comportamiento.</li>
</ul>

<h2>Patrones útiles de interacción</h2>
<div class="grid2">
  <div class="card"><h4>Interrógame primero</h4><p>"Antes de implementar, hazme las preguntas necesarias para eliminar ambigüedad (máx. 5)". Evita rehacer trabajo por suposiciones.</p></div>
  <div class="card"><h4>Plan y espera</h4><p>"Propón el plan y espera mi OK". Plan mode en Claude Code lo hace por ti.</p></div>
  <div class="card"><h4>Verificación independiente</h4><p>Una segunda sesión/subagente revisa el diff sin ver el razonamiento del primero: detecta lo que el autor no ve.</p></div>
  <div class="card"><h4>Checkpoints</h4><p>"Cada tarea = un commit con test". Facilita revertir y revisar por partes.</p></div>
  <div class="card"><h4>Registro de decisiones</h4><p>"Anota en NOTES.md las decisiones y lo pendiente". Memoria externa para sesiones largas.</p></div>
  <div class="card"><h4>Rol de abogado del diablo</h4><p>"Ahora critica tu propia solución: 3 formas en que falla en producción". Revela riesgos antes del PR.</p></div>
</div>

<h2>Errores típicos al encargar trabajo a un agente</h2>
<ul>
  <li><b>Encargo gigante</b> ("migra todo a TypeScript"): divídelo; sesiones cortas y enfocadas rinden más.</li>
  <li><b>Sin verificación</b>: el agente declara éxito sin comprobar.</li>
  <li><b>Corregir con insistencia en la misma sesión</b>: tras 2 correcciones fallidas, el contexto está contaminado; reinicia con un prompt mejor.</li>
  <li><b>Esconder restricciones</b> en tu cabeza: si no está escrito, no existe.</li>
  <li><b>Pedir "mejora lo que quieras"</b>: el agente cambia cosas que no querías. Acota el alcance.</li>
</ul>

<div class="lab"><h4>Laboratorio · Spec a PR</h4>
<p>Elige una funcionalidad pequeña real. (1) Genera el spec con el patrón "interrógame primero". (2) Pide el plan en modo plan y corrígelo. (3) Divídelo en 3–5 tareas con criterio de aceptación. (4) Impleméntalo tarea a tarea y anota cuántas correcciones necesitó cada una. Compara con hacerlo en un solo prompt largo.</p></div>
`,
quiz: [
  {q:'¿Qué elemento es más importante en el encargo a un agente?', o:['Un rol llamativo','Un criterio de éxito verificable y límites claros','Que sea muy largo','Usar mayúsculas'], a:1, w:'Sin criterio verificable el agente no sabe cuándo parar ni puede autocorregirse.'},
  {q:'Spec-driven development significa:', o:['Escribir el código y luego la documentación','Producir spec, plan y tareas revisables antes de implementar','Usar solo prompts de una línea','Evitar tests'], a:1, w:'Los artefactos intermedios se revisan barato; el código equivocado se revisa caro.'},
  {q:'Tras dos correcciones fallidas en la misma sesión conviene:', o:['Seguir insistiendo','Reiniciar la sesión con un prompt mejor que incorpore lo aprendido','Subir la temperatura','Desactivar los permisos'], a:1, w:'El contexto acumulado de intentos fallidos degrada el resultado; un inicio limpio suele ganar.'},
  {q:'En un system prompt de agente, una buena práctica es:', o:['Listar 40 prohibiciones en mayúsculas','Explicar el porqué de las reglas clave y dar una salida de emergencia ("si no estás seguro, pregunta")','No definir límites','Evitar ejemplos'], a:1, w:'Pocas reglas justificadas y una vía de escape reducen invenciones y excesos.'}
]
});
