(window.COURSE = window.COURSE || []).push({
id: 'ingenieria-inversa', part: '5 · Agentes', title: 'Ingeniería inversa: por dentro de los agentes y del código', min: 50, level: 'Avanzado',
html: String.raw`
<p class="lead">Dos significados, ambos esenciales. <b>(A)</b> Abrir la caja negra: ver qué hace realmente un agente (prompts, tools, tráfico) para dominarlo y depurarlo. <b>(B)</b> Usar agentes para entender y documentar sistemas que no conoces (legacy, bibliotecas, binarios de negocio propios).</p>

<div class="callout warn"><b class="t">Marco ético y legal</b><p>Inspecciona <b>tu propio tráfico, tus herramientas y tu propio código</b>, o software abierto/con licencia que lo permita. No se trata de extraer modelos o secretos de terceros ni de saltarse términos de servicio. Ante la duda, consulta con legal. No compartas prompts propietarios de proveedores fuera de lo permitido.</p></div>

<h1 style="font-size:24px;margin-top:30px">Parte A · Abrir la caja negra de un agente</h1>

<h2>Modelo del "iceberg"</h2>
<p>Lo que ves en la terminal es una fracción. Debajo hay: system prompt, definiciones de tools, archivos de instrucciones inyectados, historial, reglas de permisos, compactación y reintentos. Para entender por qué un agente hizo algo, hay que ver <b>lo que realmente se envió al modelo</b>.</p>

<h2>Técnica 1 · Leer el código fuente (herramientas open source)</h2>
<p>Codex CLI y OpenCode son de código abierto. Clona y lee: es la mejor clase de arquitectura de agentes.</p>
<pre data-lang="bash"><code>git clone &lt;repo-de-la-herramienta&gt; && cd &lt;repo&gt;
grep -ril "system prompt\|instructions" src | head      # dónde se arma el prompt
grep -rn "tools" src | head -30                          # cómo se definen/ejecutan tools
grep -rn "approval\|sandbox\|permission" src | head -30  # política de seguridad</code></pre>
<p>Preguntas guía: ¿cómo se construye el prompt? ¿qué tools tiene y con qué schema? ¿cómo decide cuándo pedir permiso? ¿cómo compacta el contexto? ¿cómo maneja errores de tools?</p>

<h2>Técnica 2 · Proxy de inspección del tráfico</h2>
<p>Muchas herramientas permiten cambiar la URL base de la API. Apunta a un proxy local y verás cada petición real: system prompt completo, tools enviadas, tokens, caché.</p>
<pre data-lang="bash"><code># Opción A: proxy tipo mitmproxy (mostrar y filtrar tráfico)
mitmproxy --listen-port 8080
# Opción B: proxy local mínimo que registra y reenvía a la API real
export ANTHROPIC_BASE_URL=http://localhost:8787     # variable de la herramienta/SDK
node proxy-log.js                                    # tu proxy: guarda JSON de cada request/response</code></pre>
<pre data-lang="javascript"><code>// proxy-log.js — registra peticiones y reenvía (solo para tu entorno de desarrollo)
import http from "node:http"; import fs from "node:fs";
const UPSTREAM = "https://api.anthropic.com";
http.createServer(async (req, res) =&gt; {
  const chunks = []; for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  fs.appendFileSync("traffic.jsonl", JSON.stringify({
    t: Date.now(), method: req.method, url: req.url, body: body.toString() }) + "\n");
  const up = await fetch(UPSTREAM + req.url, {
    method: req.method, headers: { ...req.headers, host: new URL(UPSTREAM).host },
    body: ["GET","HEAD"].includes(req.method) ? undefined : body });
  res.writeHead(up.status, Object.fromEntries(up.headers));
  res.end(Buffer.from(await up.arrayBuffer()));
}).listen(8787);</code></pre>
<div class="callout bad"><b class="t">Cuidado con los datos</b><p>El log contendrá tu código y claves API en cabeceras. Guarda el archivo fuera del repo, no lo subas a git, y bórralo al terminar. Si usas streaming, la respuesta llega por eventos: adapta el proxy.</p></div>
<p>Qué buscar en el tráfico: tamaño del system prompt, cuántas tools se envían, qué archivos de contexto se inyectaron, cómo crece el historial por vuelta, si hay marcas de caché, y los resultados completos de cada tool.</p>

<h2>Técnica 3 · Instrumentación con hooks y telemetría</h2>
<ul>
  <li><b>Hooks</b> en cada evento (antes/después de tool) que escriban un log JSON: tool, argumentos, duración.</li>
  <li><b>OpenTelemetry</b>: varias herramientas pueden exportar trazas/métricas (consulta la doc de monitoreo de la tuya) hacia Grafana/Honeycomb/etc.</li>
  <li>Logs de sesión locales: muchas herramientas guardan transcripciones en tu directorio de config; léelas para auditar y aprender.</li>
</ul>

<h2>Técnica 4 · Experimentos de caja negra</h2>
<p>Método científico aplicado al agente:</p>
<ol>
  <li>Hipótesis: "el agente ignora CLAUDE.md cuando el contexto supera X".</li>
  <li>Cambia <b>una</b> variable (longitud, orden de reglas, redacción).</li>
  <li>Repite N veces (los LLM son estocásticos) y mide tasa de cumplimiento.</li>
  <li>Registra y comparte el hallazgo en el kit del equipo.</li>
</ol>

<h2>Técnica 5 · Inspeccionar MCP y tools</h2>
<pre data-lang="bash"><code>npx @modelcontextprotocol/inspector &lt;comando-del-servidor&gt;   # ver tools, schemas, llamar a mano</code></pre>
<p>Lee las descripciones y schemas de las tools que expone un servidor: <b>son prompts</b>. Una descripción pobre explica por qué el agente la usa mal; una descripción con instrucciones ocultas es una señal de alarma de seguridad.</p>

<h2>Técnica 6 · Comparar prompts publicados</h2>
<p>Algunos proveedores publican los system prompts de sus apps de consumo. Estúdialos para aprender patrones de redacción (estructura, tono, manejo de casos borde), sin copiarlos a ciegas: cada prompt está calibrado para su modelo y producto.</p>

<h2>Qué debes ser capaz de explicar tras esta parte</h2>
<ul>
  <li>Qué se envía realmente al modelo en cada vuelta y cómo crece.</li>
  <li>Cómo el agente decide una tool y qué puede salir mal ahí.</li>
  <li>Por qué un comportamiento (ignorar una regla, repetir un comando) ocurre, con evidencia.</li>
</ul>

<h1 style="font-size:24px;margin-top:40px">Parte B · Ingeniería inversa de código con agentes</h1>
<p>Heredas un sistema sin documentación, sin tests y con el autor ausente. Un agente es excelente <b>leyendo y mapeando</b> si lo guías con método.</p>

<h2>Método en 7 pasos</h2>
<ol>
  <li><b>Inventario</b>: estructura, lenguajes, dependencias, puntos de entrada, cómo se ejecuta.</li>
  <li><b>Mapa de arquitectura</b>: módulos, responsabilidades, flujos de datos, integraciones externas.</li>
  <li><b>Trazado de flujos críticos</b>: sigue un caso de uso de punta a punta (request → DB → respuesta).</li>
  <li><b>Modelo de datos</b>: tablas, relaciones, invariantes implícitas.</li>
  <li><b>Tests de caracterización</b>: fija el comportamiento actual antes de tocar nada.</li>
  <li><b>Extracción de reglas de negocio</b> a documentación en lenguaje natural y revisión con quien conozca el dominio.</li>
  <li><b>Refactor/migración seguros</b> apoyados en los tests del paso 5.</li>
</ol>

<h2>Prompts por fase</h2>
<h3>Inventario y mapa</h3>
<pre data-lang="prompt"><code>Eres un arqueólogo de software. NO modifiques archivos.
Analiza este repo y entrega ARCHITECTURE.md con:
1) cómo se construye y ejecuta (comandos reales que verifiques),
2) mapa de módulos y su responsabilidad,
3) puntos de entrada (HTTP, jobs, colas, CLI),
4) dependencias externas y credenciales que requiere,
5) un diagrama Mermaid de los flujos principales,
6) lista de "zonas peligrosas" (código sin tests, magia, globals).
Marca cada afirmación como [VERIFICADO: archivo:línea] o [HIPÓTESIS].</code></pre>
<h3>Trazar un flujo</h3>
<pre data-lang="prompt"><code>Traza el flujo "cancelar suscripción" desde el endpoint hasta la base de
datos y los efectos secundarios (emails, colas, webhooks). Para cada paso:
archivo:función, qué datos cambia y qué puede fallar. Entrega un diagrama
de secuencia en Mermaid y una lista de efectos secundarios no obvios.</code></pre>
<h3>Tests de caracterización</h3>
<pre data-lang="prompt"><code>Escribe tests de caracterización para calcularFactura(). No juzgues si el
comportamiento es correcto: captura lo que HACE hoy con entradas variadas
(incluye bordes y valores raros). Si un resultado parece un bug, déjalo
documentado en un comentario TODO, pero el test debe pasar con el
comportamiento actual.</code></pre>
<h3>Extraer reglas de negocio</h3>
<pre data-lang="prompt"><code>Lee src/pricing/ y redacta las reglas de negocio en lenguaje natural,
numeradas, para validarlas con el equipo de producto. Para cada regla
indica el código que la implementa y marca incertidumbres con [PREGUNTAR].</code></pre>

<h2>Salvaguardas</h2>
<ul>
  <li>Pide que <b>distinga hechos de hipótesis</b> y exija evidencia (archivo:línea).</li>
  <li>Verifica con ejecución real: comandos, logs, tests. No aceptes descripciones sin comprobar.</li>
  <li>Valida las reglas de negocio extraídas con humanos del dominio.</li>
  <li>Código con datos sensibles o de clientes: respeta políticas de qué puede enviarse a un modelo externo.</li>
</ul>

<h2>Otras aplicaciones</h2>
<ul>
  <li><b>Entender dependencias</b>: leer el código de una librería para ver cómo hace X.</li>
  <li><b>Reconstruir APIs</b> propias sin documentar a partir de tráfico y código (OpenAPI generado y revisado).</li>
  <li><b>Migraciones</b>: inventario de uso de una API obsoleta y plan por fases.</li>
  <li><b>Análisis de incidentes</b>: reconstruir la línea de tiempo desde logs y commits.</li>
</ul>

<div class="lab"><h4>Laboratorio 15 · Dos inversas</h4>
<p><b>A)</b> Monta el proxy de logging, ejecuta una tarea sencilla con tu agente y entrega un informe: tamaño del system prompt, tools enviadas, tokens por vuelta, y una hipótesis comprobada sobre un comportamiento del agente.<br><b>B)</b> Elige un módulo legacy real. Genera ARCHITECTURE.md, un diagrama de secuencia de un flujo crítico y 10 tests de caracterización. Presenta al equipo qué reglas de negocio se descubrieron y cuáles quedaron como [PREGUNTAR].</p></div>
`,
quiz: [
  {q:'Para ver exactamente qué recibe el modelo de tu agente, la técnica más directa es:', o:['Adivinar','Un proxy de inspección que registre las peticiones a la API','Preguntarle al modelo','Reiniciar la laptop'], a:1, w:'El tráfico real muestra system prompt, tools, historial y tokens.'},
  {q:'Antes de refactorizar código legacy sin tests debes:', o:['Reescribirlo entero','Escribir tests de caracterización que fijen el comportamiento actual','Borrar lo raro','Pedir al agente que lo arregle sin tests'], a:1, w:'Los tests de caracterización dan red de seguridad.'},
  {q:'Al pedir al agente mapear un sistema, ¿qué marca ayuda más a la confianza?', o:['Letras grandes','Etiquetar cada afirmación como verificada (archivo:línea) o hipótesis','Que sea breve','Que use emojis'], a:1, w:'Separar evidencia de suposiciones evita aceptar alucinaciones.'},
  {q:'Los logs de tráfico de un proxy requieren cuidado porque:', o:['Son pesados','Contienen tu código y credenciales','Son ilegales siempre','No sirven'], a:1, w:'Guárdalos fuera del repo y bórralos al terminar.'}
]
});
