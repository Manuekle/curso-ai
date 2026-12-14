(window.COURSE = window.COURSE || []).push({
id: 'multiagentes', part: '5 · Agentes', title: 'Multiagentes, memoria y human-in-the-loop', min: 45, level: 'Avanzado', isNew: true,
html: String.raw`
<p class="lead">Más agentes no significa mejor sistema: significa <b>más costo, más superficie de fallo y más depuración</b>. Aquí aprendes cuándo vale la pena, los patrones que funcionan, cómo evitar bucles y contradicciones, cómo dar memoria a un agente y dónde poner a los humanos.</p>

<div class="callout warn"><b class="t">Regla de oro</b><p>Un solo agente bien diseñado, con buenas tools y buen contexto, resuelve la mayoría de los casos. Pasa a varios agentes solo si <b>mediste</b> que uno solo no alcanza.</p></div>

<h2>¿Cuándo SÍ tiene sentido?</h2>
<div class="grid2">
  <div class="card"><h4>Contexto aislado</h4><p>Una subtarea genera mucho ruido (explorar 200 archivos). Un subagente la hace y devuelve 20 líneas: el principal sigue limpio.</p></div>
  <div class="card"><h4>Paralelismo real</h4><p>Subtareas independientes (investigar 5 librerías, revisar 8 módulos). Ganas tiempo de reloj.</p></div>
  <div class="card"><h4>Roles con permisos distintos</h4><p>Quien lee producción no escribe; quien escribe no despliega. Separación de privilegios.</p></div>
  <div class="card"><h4>Verificación independiente</h4><p>El revisor no ve el razonamiento del autor: detecta lo que éste ya no ve (sesgo de confirmación).</p></div>
</div>
<p><b>Cuándo NO:</b> la tarea es secuencial y pequeña; el costo de coordinar supera el de hacerla; no tienes evals para saber si mejoró.</p>

<h2>Patrones</h2>
<table>
<tr><th>Patrón</th><th>Cómo funciona</th><th>Ejemplo dev</th></tr>
<tr><td><b>Orquestador–trabajadores</b></td><td>Un agente descompone y delega; los workers ejecutan y devuelven resultados; el orquestador integra.</td><td>"Migra estos 12 módulos": un worker por módulo en su worktree.</td></tr>
<tr><td><b>Pipeline (cadena)</b></td><td>Salida de un agente = entrada del siguiente.</td><td>Spec → Plan → Implementación → Revisión → PR.</td></tr>
<tr><td><b>Enrutador</b></td><td>Un clasificador elige a qué especialista pasa la petición.</td><td>Ticket → bug / feature / duda → agente especializado.</td></tr>
<tr><td><b>Paralelización</b></td><td>Misma tarea a N agentes (votación) o N tareas distintas.</td><td>3 revisores independientes; se quedan los hallazgos coincidentes.</td></tr>
<tr><td><b>Evaluador–optimizador</b></td><td>Uno produce, otro critica con rúbrica; se itera con tope.</td><td>Generador de tests + evaluador de cobertura y calidad.</td></tr>
<tr><td><b>Handoff</b></td><td>Un agente transfiere la conversación a otro con contexto resumido.</td><td>Soporte N1 → N2 con resumen del caso.</td></tr>
</table>

<h2>Un orquestador mínimo</h2>
<pre data-lang="python"><code>import json
from concurrent.futures import ThreadPoolExecutor

def orquestar(objetivo: str):
    # 1) Planificar: el orquestador devuelve subtareas independientes en JSON
    plan = json.loads(llm(
        "Divide el objetivo en 2-6 subtareas INDEPENDIENTES. Devuelve solo JSON: "
        '[{"id":"t1","descripcion":"...","archivos":["..."]}]\nObjetivo: ' + objetivo))

    # 2) Ejecutar en paralelo con agentes worker (cada uno con contexto propio y tope de pasos)
    def worker(t):
        return {"id": t["id"], "resultado": run_agent(
            "Subtarea: " + t["descripcion"] + "\nArchivos: " + ", ".join(t["archivos"]) +
            "\nNo toques nada fuera de esos archivos. Devuelve un resumen de 10 líneas.")}
    with ThreadPoolExecutor(max_workers=4) as ex:
        resultados = list(ex.map(worker, plan))

    # 3) Integrar y verificar
    informe = llm("Integra estos resultados, detecta conflictos entre ellos y lista pendientes:\n"
                  + json.dumps(resultados, ensure_ascii=False))
    return informe</code></pre>
<p>Fíjate en tres decisiones de diseño: subtareas <b>independientes</b> (sin estado compartido), <b>alcance de archivos</b> por worker (evita pisarse) y <b>resumen corto</b> de vuelta (el orquestador no se llena de ruido).</p>

<h2>Comunicación entre agentes</h2>
<ul>
  <li><b>Contratos estructurados</b>: intercambia JSON con esquema, no prosa libre. Valida en cada frontera.</li>
  <li><b>Resúmenes, no transcripciones</b>: pasar todo el historial multiplica costo y ruido.</li>
  <li><b>Artefactos compartidos</b>: archivos (spec, plan, NOTES.md) o una tabla de tareas; evita que dependan de "recordar".</li>
  <li><b>Identidad y trazabilidad</b>: cada mensaje con id de tarea, agente y padre para reconstruir el árbol de ejecución.</li>
</ul>

<h2>Evitar bucles infinitos</h2>
<table>
<tr><th>Control</th><th>Detalle</th></tr>
<tr><td>Máximo de pasos / profundidad</td><td>Por agente y por árbol; el orquestador no puede crear subagentes ilimitados.</td></tr>
<tr><td>Presupuesto de tokens y dinero</td><td>Tope por tarea; al agotarlo, detener e informar.</td></tr>
<tr><td>Detección de repetición</td><td>Misma tool con mismos argumentos N veces → abortar o cambiar estrategia.</td></tr>
<tr><td>Criterio de parada explícito</td><td>"Termina cuando los tests pasen o tras 3 intentos; entonces escala a un humano."</td></tr>
<tr><td>Timeout global</td><td>Reloj de pared por ejecución.</td></tr>
<tr><td>Disyuntor</td><td>Si el error se repite (API caída), no reintentes eternamente.</td></tr>
</table>

<h2>Contradicciones entre agentes</h2>
<ul>
  <li><b>Fuente de verdad</b>: ante conflicto gana la evidencia ejecutable (tests, logs), no la opinión de un agente.</li>
  <li><b>Árbitro</b>: un agente (o humano) recibe ambas posturas y la evidencia, y decide con rúbrica.</li>
  <li><b>Votación</b>: N agentes independientes; mayoría o intersección. Cuidado: errores correlacionados (mismo modelo, mismo sesgo).</li>
  <li><b>Escalado</b>: si no hay consenso en M rondas, pasa a un humano con el resumen del desacuerdo.</li>
</ul>

<h2>Memoria de agentes</h2>
<div class="grid2">
  <div class="card"><h4>Memoria de trabajo</h4><p>Es la ventana de contexto. Efímera y limitada: compacta y descarga a archivos.</p></div>
  <div class="card"><h4>Memoria de sesión / tarea</h4><p>Estado externo: plan, tareas hechas, decisiones (NOTES.md, base de datos). Permite retomar tras reiniciar.</p></div>
  <div class="card"><h4>Memoria a largo plazo</h4><p>Hechos y preferencias persistentes (CLAUDE.md, memoria del agente, vector store de episodios). Debe poder <b>editarse y borrarse</b>.</p></div>
  <div class="card"><h4>Memoria procedimental</h4><p>Cómo hacer cosas: skills, runbooks, plantillas. Se versiona como código.</p></div>
</div>
<div class="callout bad"><b class="t">Riesgos de la memoria</b><p>Memorias obsoletas que contradicen la realidad, información sensible persistida sin querer y <b>memory poisoning</b> (un documento malicioso que "enseña" al agente algo falso). Decide qué se guarda, quién lo escribe, cuánto vive y cómo se audita.</p></div>

<h2>Human-in-the-loop (HITL): dónde poner al humano</h2>
<table>
<tr><th>Patrón</th><th>Cuándo</th><th>Ejemplo</th></tr>
<tr><td><b>Aprobación previa</b></td><td>Acción irreversible o de alto impacto</td><td>Enviar correo, desplegar, borrar datos, pagos.</td></tr>
<tr><td><b>Revisión posterior con rollback</b></td><td>Acción reversible y frecuente</td><td>PR abierto por agente; humano revisa antes de merge.</td></tr>
<tr><td><b>Escalado por confianza</b></td><td>El agente duda</td><td>"No estoy seguro entre A y B: ¿cuál prefieres?"</td></tr>
<tr><td><b>Muestreo de auditoría</b></td><td>Alto volumen, bajo riesgo individual</td><td>Un humano revisa 5 % de las clasificaciones automáticas.</td></tr>
<tr><td><b>Doble llave</b></td><td>Crítico</td><td>Dos personas (o persona + control automático) aprueban.</td></tr>
</table>
<ul>
  <li>Diseña la <b>pantalla de aprobación</b>: muestra qué hará, con qué datos y qué cambia, no solo "¿Aprobar?".</li>
  <li>Cuidado con la <b>fatiga de aprobación</b>: si pides permiso 50 veces, la gente pulsa "sí" a todo. Pide pocas, relevantes y agrupadas.</li>
  <li>Registra quién aprobó qué y cuándo (auditoría).</li>
</ul>

<h2>Costo y observabilidad en multiagente</h2>
<ul>
  <li>El costo se multiplica: cada agente carga su propio system prompt, tools y contexto. Mide <b>costo por tarea completa</b>, no por llamada.</li>
  <li>Trazas con árbol de ejecución (qué agente llamó a cuál, con qué entrada/salida, tokens, tiempo). Sin esto, depurar es imposible.</li>
  <li>Evalúa con y sin multiagente en tu set de tareas: si no gana en calidad o tiempo, quítalo.</li>
</ul>

<div class="lab"><h4>Laboratorio · ¿Uno o varios?</h4>
<p>Toma una tarea real de revisión (p. ej. revisar un PR de 15 archivos). Impleméntala (a) con un solo agente y (b) con orquestador + 3 revisores especializados (seguridad, rendimiento, estilo/tests). Mide: hallazgos correctos, falsos positivos, tokens, costo y tiempo. Documenta cuándo (b) justificó su costo. Añade un tope de pasos y una detección de repetición a ambos.</p></div>
`,
quiz: [
  {q:'Un buen motivo para usar un subagente es:', o:['Que suena más avanzado','Aislar el ruido de una subtarea y devolver solo un resumen al agente principal','Gastar más tokens','Evitar los tests'], a:1, w:'El contexto aislado protege la ventana del principal y suele mejorar la calidad.'},
  {q:'Ante dos agentes que se contradicen, lo más sólido es:', o:['Elegir al azar','Priorizar evidencia ejecutable (tests/logs), usar un árbitro y escalar a humano si no hay consenso','Que gane el último','Promediar sus textos'], a:1, w:'La evidencia verificable resuelve mejor que la opinión; el humano es la salida si persiste el desacuerdo.'},
  {q:'La "fatiga de aprobación" en HITL significa:', o:['El humano trabaja demasiadas horas','Si se pide permiso demasiadas veces la gente aprueba sin leer, anulando el control','El agente se cansa','Los permisos caducan'], a:1, w:'Pocas aprobaciones, relevantes y con información clara protegen más que muchas ciegas.'},
  {q:'¿Qué debe medirse al comparar uno vs. varios agentes?', o:['Solo la velocidad','Calidad, falsos positivos, costo total por tarea y tiempo','El número de agentes','Nada, siempre gana multiagente'], a:1, w:'El multiagente solo se justifica si mejora algo medible a un costo asumible.'}
]
});
