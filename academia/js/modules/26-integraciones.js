(window.COURSE = window.COURSE || []).push({
id: 'integraciones', part: '6 · Producción', title: 'Integraciones empresariales: APIs, webhooks y autenticación', min: 45, level: 'Intermedio', isNew: true,
html: String.raw`
<p class="lead">Un agente útil <b>hace cosas en sistemas reales</b>: crea tickets, consulta el ERP, envía correos. Eso significa hablar con APIs ajenas, recibir eventos y respetar identidad y permisos. Aquí está la base de ingeniería que evita que tu integración falle un lunes por la mañana.</p>

<h2>Dónde encaja la IA en una integración</h2>
<div class="flow"><span>Evento (webhook / cron / usuario)</span><i>→</i><span>Cola</span><i>→</i><span>Worker + LLM/agente</span><i>→</i><span>Tools → APIs</span><i>→</i><span>Resultado + auditoría</span></div>
<p>El LLM es <b>un componente</b>: alrededor van colas, reintentos, idempotencia, límites y logs. La mayoría de los incidentes de "IA" en producción son en realidad fallos de integración clásicos.</p>

<h2>REST en 5 minutos (lo que importa a un agente)</h2>
<table>
<tr><th>Método</th><th>Uso</th><th>Idempotente</th><th>Seguro (solo lectura)</th></tr>
<tr><td>GET</td><td>Leer</td><td>Sí</td><td>Sí</td></tr>
<tr><td>POST</td><td>Crear / acciones</td><td><b>No</b></td><td>No</td></tr>
<tr><td>PUT</td><td>Reemplazar</td><td>Sí</td><td>No</td></tr>
<tr><td>PATCH</td><td>Modificar parcialmente</td><td>Depende</td><td>No</td></tr>
<tr><td>DELETE</td><td>Borrar</td><td>Sí</td><td>No</td></tr>
</table>
<table>
<tr><th>Código</th><th>Significa</th><th>¿Reintentar?</th></tr>
<tr><td>200 / 201 / 204</td><td>OK / creado / sin contenido</td><td>—</td></tr>
<tr><td>400 / 422</td><td>Petición inválida</td><td>No: corrige la petición (devuelve el error al modelo)</td></tr>
<tr><td>401 / 403</td><td>No autenticado / sin permiso</td><td>No (401: renovar token una vez)</td></tr>
<tr><td>404 / 409</td><td>No existe / conflicto</td><td>No</td></tr>
<tr><td>429</td><td>Demasiadas peticiones</td><td>Sí, con backoff y <code>Retry-After</code></td></tr>
<tr><td>500 / 502 / 503 / 504</td><td>Fallo del servidor</td><td>Sí, con backoff y tope</td></tr>
</table>

<h2>Retry con backoff exponencial + jitter</h2>
<pre data-lang="python"><code>import random, time, requests

def llamar(url, intentos=5, **kw):
    for n in range(intentos):
        try:
            r = requests.request(timeout=15, url=url, **kw)
            if r.status_code in (429, 500, 502, 503, 504):
                espera = float(r.headers.get("Retry-After", 0)) or min(30, 2 ** n)
                time.sleep(espera + random.uniform(0, 0.5))     # jitter: evita avalanchas sincronizadas
                continue
            r.raise_for_status()
            return r.json()
        except (requests.ConnectionError, requests.Timeout):
            time.sleep(min(30, 2 ** n) + random.uniform(0, 0.5))
    raise RuntimeError("API no disponible tras " + str(intentos) + " intentos")</code></pre>
<div class="callout warn"><b class="t">Reintentar un POST puede duplicar efectos</b><p>Si el servidor procesó la petición pero la respuesta se perdió, reintentar crea un segundo cobro/ticket/correo. Por eso existe la idempotencia.</p></div>

<h2>Idempotencia</h2>
<p>Una operación es idempotente si ejecutarla N veces deja el mismo estado que ejecutarla una. Para acciones que no lo son (POST), envía una <b>clave de idempotencia</b>:</p>
<pre data-lang="python"><code>import uuid
clave = "agente-" + tarea_id + "-" + paso            # determinista por (tarea, paso), no aleatoria por reintento
requests.post(API + "/pagos", json=datos,
              headers={"Idempotency-Key": clave})     # el servidor devuelve el resultado original si repites
</code></pre>
<p>En tus propias tools: registra en tu base de datos "paso X de la tarea Y ya ejecutado" y no lo repitas al reanudar un workflow.</p>

<h2>Webhooks: recibir eventos</h2>
<ol class="steps">
  <li><b>Responde rápido</b>Valida, encola y devuelve 200 en menos de unos segundos. El procesamiento (y el LLM) ocurre en un worker, no en la petición.</li>
  <li><b>Verifica la firma</b>HMAC del cuerpo con el secreto compartido; compara en tiempo constante. Sin esto, cualquiera puede inyectar eventos.</li>
  <li><b>Deduplica</b>Los proveedores reenvían (at-least-once). Guarda el <code>event_id</code> procesado.</li>
  <li><b>Tolera desorden</b>Los eventos pueden llegar fuera de orden: usa timestamps/versiones y consulta el estado actual si hace falta.</li>
  <li><b>Dead-letter queue</b>Los que fallan N veces van a una cola aparte para revisión humana, no se pierden.</li>
</ol>
<pre data-lang="ts"><code>import crypto from "node:crypto";

function firmaValida(rawBody: Buffer, header: string, secreto: string): boolean {
  const esperado = crypto.createHmac("sha256", secreto).update(rawBody).digest("hex");
  const a = Buffer.from(esperado), b = Buffer.from(header);
  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
}
// app.post("/webhook", rawBodyParser, (req, res) => {
//   if (!firmaValida(req.body, req.get("x-signature") ?? "", process.env.WEBHOOK_SECRET!)) return res.sendStatus(401);
//   if (yaProcesado(evento.id)) return res.sendStatus(200);
//   cola.add("procesar-evento", evento);   // trabajo pesado fuera
//   res.sendStatus(200);
// });</code></pre>

<h2>Rate limiting y colas</h2>
<ul>
  <li>Respeta los límites del proveedor (de tu LLM <b>y</b> de las APIs que llama tu agente): limita concurrencia por cliente con un semáforo/cola.</li>
  <li>Usa colas (SQS, Redis/BullMQ, RabbitMQ, Postgres + SKIP LOCKED) para absorber picos y reintentar con control.</li>
  <li>Pon <b>prioridades</b>: lo interactivo (usuario esperando) antes que lo masivo (backfills).</li>
  <li>Aplica <b>backpressure</b>: si la cola crece sin parar, rechaza o degrada antes de caer.</li>
</ul>

<h2>Autenticación y autorización</h2>
<table>
<tr><th>Concepto</th><th>Pregunta</th><th>Ejemplo</th></tr>
<tr><td><b>Autenticación</b></td><td>¿Quién eres?</td><td>Login SSO, token de servicio.</td></tr>
<tr><td><b>Autorización</b></td><td>¿Qué puedes hacer?</td><td>Roles, scopes, políticas por recurso.</td></tr>
</table>
<ul>
  <li><b>OAuth 2.0</b>: el usuario delega acceso limitado a tu app con <i>scopes</i>; recibes access token (corto) y refresh token (largo, guárdalo cifrado). Pide <b>solo los scopes necesarios</b>.</li>
  <li><b>JWT</b>: token firmado con claims (sub, exp, roles). Valida firma, <code>exp</code>, <code>aud</code> y <code>iss</code> siempre; nunca confíes en el contenido sin verificar.</li>
  <li><b>RBAC / ABAC</b>: permisos por rol o por atributos (equipo, proyecto, sensibilidad). Para agentes, ABAC suele encajar mejor.</li>
  <li><b>Mínimo privilegio</b>: credenciales propias del agente, solo lectura por defecto, con caducidad y rotación.</li>
</ul>
<div class="callout bad"><b class="t">El agente actúa con los permisos del usuario, no con los suyos</b><p>El error de seguridad más común: un agente con una cuenta de servicio todopoderosa que cualquier usuario puede usar para leer datos que no le corresponden. Propaga la identidad del usuario (token delegado) y autoriza <b>en cada tool</b>, no solo en la entrada.</p></div>

<h2>Diseñar tools de integración para agentes</h2>
<ul>
  <li><b>Una tool por intención</b> (<code>crear_ticket</code>, <code>buscar_cliente</code>), no un <code>http_request</code> genérico.</li>
  <li><b>Esquema estricto</b> y validación en servidor; errores claros que el modelo pueda entender y corregir.</li>
  <li><b>Separa lectura y escritura</b>; las escrituras con confirmación, idempotencia y límite de cantidad.</li>
  <li><b>Respuestas acotadas</b>: pagina y resume; no devuelvas 5 MB de JSON al contexto.</li>
  <li><b>Dry-run</b>: modo que describe qué haría sin hacerlo.</li>
</ul>

<h2>Patrones de arquitectura típicos</h2>
<div class="grid2">
  <div class="card"><h4>Agente + ERP / CRM</h4><p>Tools de lectura amplias, escritura mínima con aprobación. Cache de catálogos. Auditoría por transacción.</p></div>
  <div class="card"><h4>Agente + Google Workspace / Microsoft 365</h4><p>OAuth delegado por usuario; scopes mínimos (solo lectura de Drive/Calendar); nunca enviar correos sin confirmación.</p></div>
  <div class="card"><h4>Agente + CI/CD y repos</h4><p>Token con permisos por repo; PRs en lugar de push directo; sin acceso a secretos de producción.</p></div>
  <div class="card"><h4>Agente + MCP</h4><p>Servidores MCP como capa de acceso estandarizada y auditada a cada sistema (módulo 17).</p></div>
</div>

<div class="lab"><h4>Laboratorio · Integración a prueba de lunes</h4>
<p>Implementa un worker que recibe un webhook (p. ej. "ticket creado"), verifica la firma, deduplica por id, encola, clasifica con el LLM y llama a una API para etiquetar el ticket con idempotencia y retry con backoff. Simula: evento duplicado, API respondiendo 429, 503 y un timeout. Demuestra con logs que no se duplicó ninguna etiqueta y que nada se perdió.</p></div>
`,
quiz: [
  {q:'Reintentar un POST sin clave de idempotencia puede:', o:['Ser siempre seguro','Duplicar el efecto (doble cobro, doble ticket) si la primera petición sí se procesó','Acelerar el sistema','Anular la primera petición'], a:1, w:'Una respuesta perdida no implica una petición no procesada; la clave de idempotencia lo resuelve.'},
  {q:'Al recibir un webhook, lo correcto es:', o:['Procesarlo todo, incluido el LLM, antes de responder','Verificar firma, deduplicar, encolar y responder rápido; procesar en un worker','Ignorar la firma','Responder 500 para que reintenten'], a:1, w:'Responder rápido evita reenvíos; la firma impide eventos falsos; la deduplicación cubre el at-least-once.'},
  {q:'En autorización de agentes, lo más seguro es:', o:['Una cuenta de servicio con todos los permisos','Propagar la identidad del usuario y autorizar en cada tool con mínimo privilegio','Dar acceso total y confiar en el prompt','Compartir un único token'], a:1, w:'Si el agente puede más que el usuario, el agente se convierte en una puerta trasera.'},
  {q:'Un 429 debe tratarse con:', o:['Reintento inmediato en bucle','Backoff exponencial con jitter y respeto de Retry-After','Ignorar el error','Cambiar el método HTTP'], a:1, w:'Reintentos inmediatos empeoran la saturación; el jitter evita avalanchas sincronizadas.'}
]
});
