(window.COURSE = window.COURSE || []).push({
id: 'prompt-basico', part: '2 · Prompting y contexto', title: 'Prompting: fundamentos', min: 30, level: 'Básico',
html: String.raw`
<p class="lead">Un prompt es una <b>especificación</b>. Si le explicaras la tarea a un ingeniero brillante que acaba de llegar y no conoce tu empresa, ¿qué le dirías? Eso es un buen prompt.</p>

<h2>Anatomía de un buen prompt</h2>
<table>
<tr><th>Bloque</th><th>Pregunta que responde</th><th>Ejemplo</th></tr>
<tr><td><b>Rol / contexto</b></td><td>¿Quién eres y en qué situación estamos?</td><td>"Eres un ingeniero backend senior en un monolito Rails 7."</td></tr>
<tr><td><b>Tarea</b></td><td>¿Qué debo hacer exactamente?</td><td>"Añade paginación por cursor al endpoint GET /orders."</td></tr>
<tr><td><b>Datos / archivos</b></td><td>¿Con qué información trabajo?</td><td>Código, logs, errores, esquema de BD.</td></tr>
<tr><td><b>Restricciones</b></td><td>¿Qué debo respetar?</td><td>"No cambies la API pública. Compatible con Postgres 14."</td></tr>
<tr><td><b>Formato de salida</b></td><td>¿Cómo entrego el resultado?</td><td>"Diff unificado + lista de riesgos."</td></tr>
<tr><td><b>Criterio de éxito</b></td><td>¿Cómo sé que terminé?</td><td>"Los tests de orders_spec pasan y rubocop sin errores."</td></tr>
</table>

<h2>Plantilla base</h2>
<pre data-lang="prompt"><code>CONTEXTO
Trabajamos en [proyecto]. Stack: [lenguajes/frameworks]. Convenciones: [resumen o ruta].

TAREA
[Verbo claro + resultado concreto].

ENTRADAS
[Archivos, errores, logs, ejemplos].

RESTRICCIONES
- [Lo que NO debe cambiar]
- [Estilo / librerías permitidas]

SALIDA ESPERADA
[Formato exacto].

CRITERIO DE ÉXITO
[Cómo verificarlo: comando de test, comportamiento observable].</code></pre>

<h2>Los 7 principios</h2>
<ol>
  <li><b>Sé específico.</b> "Mejora este código" es vago. "Reduce la complejidad ciclomática de processOrder() a menos de 10 sin cambiar su firma" es accionable.</li>
  <li><b>Da el porqué.</b> El motivo permite al modelo generalizar: "no uses regex porque el input viene de usuarios y puede causar ReDoS".</li>
  <li><b>Muestra, no solo cuentes.</b> Un ejemplo de salida vale más que 3 párrafos.</li>
  <li><b>Dilo en positivo.</b> "Responde en prosa breve" funciona mejor que "no uses listas".</li>
  <li><b>Separa instrucciones de datos.</b> Usa delimitadores (etiquetas XML, bloques de código) para que no se mezclen.</li>
  <li><b>Pide que pregunte.</b> "Si falta información crítica, hazme preguntas antes de empezar."</li>
  <li><b>Itera.</b> El primer prompt rara vez es el mejor. Cambia una cosa a la vez y compara.</li>
</ol>

<h2>Antes y después</h2>
<div class="grid2">
  <div class="card"><h4>❌ Vago</h4><pre><code>arregla el bug del login</code></pre></div>
  <div class="card"><h4>✅ Específico</h4><pre><code>El login falla con 500 cuando el email tiene mayúsculas.
Traza: [pegar stack trace].
Archivo probable: src/auth/login.ts.
Reproduce primero con un test que falle,
luego corrige y confirma que todos
los tests de src/auth pasan.</code></pre></div>
</div>

<h2>Errores comunes</h2>
<ul>
  <li>Asumir que el modelo conoce tu repo, tus convenciones o el incidente de ayer.</li>
  <li>Pedir cinco cosas distintas en un mensaje.</li>
  <li>Pegar 50 archivos "por si acaso" (ruido > señal).</li>
  <li>No definir cómo verificar → resultados "parecen bien" pero no lo están.</li>
  <li>Discutir en círculos en la misma conversación en vez de reiniciar con un mejor prompt.</li>
</ul>

<h2>Prompts de desarrollo listos para usar</h2>
<h3>Explicar código desconocido</h3>
<pre data-lang="prompt"><code>Explícame src/billing/ como si me incorporara hoy al equipo.
Dame: 1) responsabilidad del módulo, 2) flujo principal paso a paso con
nombres de archivos y funciones, 3) dependencias externas, 4) zonas
frágiles o confusas. Cita rutas y líneas. No inventes: si dudas, dilo.</code></pre>
<h3>Code review</h3>
<pre data-lang="prompt"><code>Revisa este diff como revisor senior. Prioriza: bugs y casos borde,
seguridad, concurrencia, rendimiento, mantenibilidad. Ignora estilo que
el linter ya cubre. Para cada hallazgo: severidad, archivo:línea, por qué
importa, fix propuesto. Si no encuentras problemas serios, dilo.</code></pre>
<h3>Generar tests</h3>
<pre data-lang="prompt"><code>Escribe tests para calculateDiscount() en src/pricing.ts usando Vitest.
Cubre: caso normal, límites (0, negativos, máximo), tipos inválidos y los
errores que lanza. Sigue el estilo de tests/pricing.spec.ts. Ejecútalos
y ajusta hasta que pasen. No modifiques el código bajo prueba.</code></pre>
<h3>Depurar</h3>
<pre data-lang="prompt"><code>Error: [mensaje exacto]
Pasa cuando: [condiciones]. Funciona cuando: [contraste].
Cambios recientes: [commits]. Genera 3 hipótesis ordenadas por
probabilidad y, para cada una, cómo confirmarla. No cambies código
hasta que confirmemos la causa.</code></pre>

<div class="lab"><h4>Laboratorio 3 · Reescribe 3 prompts</h4>
<p>Toma tres prompts reales que hayas usado esta semana. Reescríbelos con la plantilla base. Ejecuta ambas versiones y compara resultados. Guarda tus mejores prompts en un archivo <code>prompts/</code> del repo del equipo.</p></div>
`,
quiz: [
  {q:'¿Qué hace más accionable a este prompt: "mejora el código"?', o:['Ponerlo en mayúsculas','Definir tarea concreta, restricciones y criterio de éxito verificable','Añadir "por favor"','Hacerlo más corto'], a:1, w:'Tarea, restricciones y éxito verificable convierten el deseo en especificación.'},
  {q:'¿Por qué explicar el "porqué" de una restricción?', o:['Para alargar el prompt','Porque permite al modelo generalizar a casos que no listaste','Porque el modelo se ofende si no','No sirve de nada'], a:1, w:'El motivo guía decisiones en situaciones no previstas.'},
  {q:'Llevas 10 mensajes corrigiendo al modelo sin avanzar. Lo mejor es:', o:['Insistir con mayúsculas','Reiniciar la conversación con un prompt mejor que incorpore lo aprendido','Cambiar de empresa','Subir la temperatura'], a:1, w:'Un contexto lleno de intentos fallidos contamina; reiniciar con una buena especificación suele ser más rápido.'}
]
});
