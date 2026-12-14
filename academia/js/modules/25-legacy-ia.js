(window.COURSE = window.COURSE || []).push({
id: 'legacy-ia', part: '5 · Agentes', title: 'Ingeniería inversa de código legacy con IA', min: 45, level: 'Avanzado', isNew: true,
html: String.raw`
<p class="lead">Heredar un sistema sin documentación, sin tests y con el autor original ausente es el escenario donde la IA más tiempo ahorra… y donde más daño hace si se usa sin método. Este módulo es el <b>método</b>: entender primero, fijar el comportamiento con tests, y solo entonces modificar.</p>

<div class="callout warn"><b class="t">Principio central</b><p>La IA propone hipótesis sobre qué hace el código. <b>Una hipótesis no es un hecho hasta que la verificas</b> ejecutando, probando o contrastando con datos reales. Todo el método existe para convertir hipótesis en hechos.</p></div>

<h2>El proceso en 6 fases</h2>
<div class="flow"><span>1 Orientarse</span><i>→</i><span>2 Mapear</span><i>→</i><span>3 Trazar flujos</span><i>→</i><span>4 Fijar con tests</span><i>→</i><span>5 Documentar</span><i>→</i><span>6 Modernizar</span></div>

<h2>Fase 1 · Orientarse (30 minutos)</h2>
<p>Objetivo: saber qué es, cómo se ejecuta y qué lo rodea, sin leer línea por línea.</p>
<pre data-lang="prompt"><code>Eres un ingeniero que se incorpora a un sistema heredado. Sin modificar nada:
1) Lee README, manifiestos (package.json, pom.xml, requirements, Gemfile), Dockerfile y CI.
2) Dime: lenguaje/versión, framework, cómo se compila, cómo se ejecuta y cómo se prueba.
3) Lista los puntos de entrada (main, controladores, jobs, colas, cron).
4) Lista las integraciones externas (BD, APIs, colas, ficheros, correos).
5) Marca qué es "confirmado" (lo viste) y qué es "suposición".</code></pre>

<h2>Fase 2 · Mapear la arquitectura</h2>
<ul>
  <li><b>Estructura</b>: módulos, capas, dependencias entre paquetes (pide un diagrama mermaid y verifícalo contra los imports reales).</li>
  <li><b>Datos</b>: esquema de BD, tablas "calientes", quién escribe y quién lee cada una. El esquema suele contar la historia del negocio mejor que el código.</li>
  <li><b>Hotspots</b>: archivos más modificados (<code>git log --stat</code>, churn) y más grandes: ahí están los riesgos y el conocimiento.</li>
  <li><b>Código muerto</b>: candidatos (sin referencias) → <b>verifica con cobertura en ejecución real</b> antes de borrar.</li>
</ul>
<pre data-lang="bash"><code># Archivos con más cambios en el último año (donde vive el dolor)
git log --since="1 year ago" --name-only --pretty=format: | sort | uniq -c | sort -rn | head -20

# Quién conoce cada zona (para preguntar a humanos)
git shortlog -sn -- src/pagos/</code></pre>

<h2>Fase 3 · Trazar flujos de negocio de punta a punta</h2>
<p>Elige 3–5 flujos críticos (alta de cliente, cobro, cierre de mes) y sigue cada uno desde el punto de entrada hasta la BD y las integraciones.</p>
<pre data-lang="prompt"><code>Traza el flujo "[nombre]" desde [punto de entrada] hasta persistencia y llamadas externas.
Entrégalo como:
- secuencia numerada con archivo:línea por paso,
- diagrama de secuencia en mermaid,
- reglas de negocio implícitas (condiciones, números mágicos, excepciones por cliente),
- efectos secundarios (emails, colas, cachés, jobs),
- puntos donde NO estás seguro y qué evidencia (log, dato, ejecución) lo confirmaría.</code></pre>
<div class="callout tip"><b class="t">Confirma ejecutando</b><p>Ejecuta el flujo en un entorno de prueba con logging o depurador y compara con lo que el agente dijo. Las discrepancias son oro: ahí están las reglas ocultas.</p></div>

<h2>Fase 4 · Fijar el comportamiento: tests de caracterización</h2>
<p>Sin tests, cualquier cambio es una apuesta. Un <b>test de caracterización</b> no verifica que el comportamiento sea <i>correcto</i>, verifica que <i>sigue siendo el mismo</i>. Registra lo que el código hace hoy, incluidos sus bugs.</p>
<ol class="steps">
  <li><b>Captura datos reales (anonimizados)</b>Entradas y salidas de producción o staging para los flujos clave.</li>
  <li><b>Genera tests por casos</b>Pide al agente tests que llamen al código actual con esas entradas y aserten la salida observada (golden master / snapshots).</li>
  <li><b>Cubre ramas raras</b>Busca con cobertura qué ramas no se ejercitan y pide casos que las cubran.</li>
  <li><b>Marca lo sospechoso</b>Si un resultado parece un bug, no lo arregles aún: anótalo (<code>KNOWN_BUG</code>) y decide con negocio.</li>
</ol>
<pre data-lang="python"><code># Ejemplo: golden master para una función de precios legacy
import json, pytest
from legacy.pricing import calcular_total

CASOS = json.load(open("tests/golden/pricing_cases.json"))   # [{"in": {...}, "out": 123.45}, ...]

@pytest.mark.parametrize("caso", CASOS)
def test_pricing_igual_que_produccion(caso):
    assert calcular_total(**caso["in"]) == pytest.approx(caso["out"])</code></pre>

<h2>Fase 5 · Documentar lo descubierto (y que viva en el repo)</h2>
<ul>
  <li><b>Mapa de arquitectura</b> y <b>glosario del dominio</b> (los nombres del código vs. los del negocio).</li>
  <li><b>ADRs retroactivos</b>: "por qué parece estar así", marcando qué es evidencia y qué conjetura.</li>
  <li><b>Runbooks</b>: cómo desplegar, reiniciar jobs, qué mirar cuando falla X.</li>
  <li><b>AGENTS.md del sistema legacy</b>: zonas peligrosas, comandos, trampas. Convierte tu aprendizaje en contexto para el siguiente agente (¡y el siguiente humano!).</li>
</ul>

<h2>Fase 6 · Modernizar sin big-bang</h2>
<table>
<tr><th>Estrategia</th><th>Idea</th><th>Rol del agente</th></tr>
<tr><td><b>Strangler fig</b></td><td>Nuevas rutas/funciones en el sistema nuevo; el viejo se "estrangula" gradualmente tras un proxy.</td><td>Reimplementa un flujo y compara salidas contra el legacy (tests de equivalencia).</td></tr>
<tr><td><b>Seam / extracción</b></td><td>Introduce costuras (interfaces) para aislar y sustituir piezas.</td><td>Propone el refactor mecánico con los tests de caracterización como red.</td></tr>
<tr><td><b>Migración de lenguaje/framework</b></td><td>Traducir módulo a módulo.</td><td>Traducción asistida + ejecución paralela de ambas versiones con las mismas entradas.</td></tr>
<tr><td><b>Migración de datos</b></td><td>Cambios de esquema en fases (expandir → migrar → contraer).</td><td>Genera scripts y verificaciones de conteo/integridad; humano revisa.</td></tr>
</table>
<div class="callout"><b class="t">Verificación por equivalencia</b><p>Ejecuta el código viejo y el nuevo con las <b>mismas entradas reales</b> y compara salidas. Cualquier diferencia es un hallazgo: un bug nuevo o una regla oculta que faltaba.</p></div>

<h2>Ingeniería inversa más allá del código fuente</h2>
<ul>
  <li><b>Binarios / sin fuente</b>: decompiladores y herramientas de análisis ayudan al agente a leer pseudocódigo; úsalo solo con autorización y respetando licencias (módulo 29).</li>
  <li><b>APIs sin documentación</b>: observa el tráfico real (HAR, proxy), pide al agente un borrador de OpenAPI y valídalo con llamadas reales.</li>
  <li><b>Esquemas de base de datos</b>: genera un diagrama ER desde el catálogo y deduce relaciones por nombres y datos; confirma con quien opera.</li>
  <li><b>Formatos propietarios</b>: muestras + hipótesis + un parser de prueba que valide contra todas las muestras.</li>
</ul>
<div class="callout bad"><b class="t">Límites éticos y legales</b><p>Solo analiza código y sistemas sobre los que tengas derecho (propiedad, licencia o autorización por escrito). La ingeniería inversa de software de terceros puede estar restringida por contrato o ley. Ante la duda, consulta a legal.</p></div>

<h2>Errores clásicos</h2>
<ul>
  <li>Confiar en el resumen del agente sin ejecutar nada: el código "lee" distinto a como se comporta.</li>
  <li>Refactorizar antes de tener tests de caracterización.</li>
  <li>Borrar "código muerto" que se ejecuta una vez al año (cierre fiscal).</li>
  <li>Reescritura total "porque el agente lo hace rápido": el costo está en reproducir el comportamiento, no en escribir código.</li>
  <li>Pegar código propietario o datos de clientes en servicios no aprobados.</li>
</ul>

<div class="lab"><h4>Laboratorio · Adopta un módulo huérfano</h4>
<p>Elige un módulo legacy real (o un repo antiguo). Entrega: (1) ficha de orientación (fase 1), (2) diagrama de arquitectura verificado, (3) traza de 2 flujos con evidencia de ejecución, (4) 15+ tests de caracterización, (5) AGENTS.md del módulo con trampas y comandos, y (6) un refactor pequeño protegido por esos tests. Anota cuántas hipótesis del agente resultaron falsas al ejecutarlas.</p></div>
`,
quiz: [
  {q:'¿Qué es un test de caracterización?', o:['Un test que verifica que el comportamiento es correcto según la especificación','Un test que fija el comportamiento ACTUAL (incluidos sus bugs) para poder cambiar el código con seguridad','Un test de rendimiento','Un test de UI'], a:1, w:'Registra lo que el sistema hace hoy; es la red de seguridad del refactor.'},
  {q:'Un resumen generado por el agente sobre cómo funciona un flujo es:', o:['Un hecho','Una hipótesis que debes confirmar ejecutando o contrastando con datos','Irrelevante','Siempre erróneo'], a:1, w:'La confirmación empírica convierte hipótesis en conocimiento.'},
  {q:'Para modernizar un sistema crítico sin interrupciones conviene:', o:['Reescribirlo todo y cambiarlo un viernes','Strangler fig: reemplazar flujo a flujo comparando salidas con el legacy','Borrar el código viejo','Congelar el sistema'], a:1, w:'La migración incremental con verificación por equivalencia reduce el riesgo.'},
  {q:'Antes de borrar "código muerto" debes:', o:['Borrarlo si no hay referencias','Verificar con cobertura en ejecución real que no se usa (jobs anuales, reflexión, configuración)','Preguntarle al modelo y listo','Comentarlo'], a:1, w:'La ausencia de referencias estáticas no demuestra que no se ejecute.'}
]
});
