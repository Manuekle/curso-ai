(window.COURSE = window.COURSE || []).push({
id: 'recetas-prompts', part: '2 · Prompting y contexto', title: 'Recetas de prompts para el día a día del dev', min: 45, level: 'Básico', isNew: true,
html: String.raw`
<p class="lead">Una biblioteca de prompts probados para las tareas que haces cada semana. Cada receta sigue la misma estructura (contexto, tarea, restricciones, salida, verificación): cópiala, cambia los corchetes y mejórala con tu experiencia.</p>

<div class="callout tip"><b class="t">Cómo usar las recetas</b><p>En un agente de código (Claude Code, Codex, OpenCode) no pegues archivos: <b>nombra las rutas</b> y deja que los lea. En un chat web sí tendrás que pegar el código. Guarda tus mejores versiones como <b>slash commands o skills</b> (módulos 13–14).</p></div>

<div class="widget" data-widget="promptlint"></div>

<h2>1. Entender código desconocido</h2>
<pre data-lang="prompt"><code>Quiero entender [módulo/archivo/función] sin modificar nada.
Dame:
1) responsabilidad en una frase,
2) flujo principal paso a paso (con archivo:línea),
3) dependencias externas (BD, colas, APIs),
4) efectos secundarios y estados compartidos,
5) tres puntos donde es fácil romperlo al cambiarlo.
Si algo no lo puedes confirmar leyendo el código, márcalo como "suposición".</code></pre>

<h2>2. Depurar un error</h2>
<pre data-lang="prompt"><code>Este error aparece al [acción]:
[stack trace o log]
Contexto: [versión, entorno, cuándo empezó, qué cambió].
Tarea: no arregles todavía. Formula 3 hipótesis ordenadas por probabilidad,
y para cada una el comando o log que la confirmaría o descartaría.
Después ejecuta la comprobación de la más probable y dime qué encontraste.</code></pre>
<p>Separar <b>diagnóstico</b> de <b>arreglo</b> evita el parche que oculta el síntoma.</p>

<h2>3. Escribir un test que reproduce un bug (antes de arreglarlo)</h2>
<pre data-lang="prompt"><code>Bug: [descripción y pasos].
Escribe PRIMERO un test que falle por la razón correcta en [archivo de tests],
siguiendo el estilo de los tests vecinos. Ejecútalo y confirma que falla con
[mensaje esperado]. No toques el código de producción en este paso.</code></pre>

<h2>4. Implementar una funcionalidad pequeña</h2>
<pre data-lang="prompt"><code>Objetivo: [comportamiento observable].
Reglas: sigue los patrones de [archivo de referencia]; no añadas dependencias;
no cambies firmas públicas.
Plan: antes de editar, lista los archivos que tocarás y por qué.
Hecho cuando: [comando de tests] y [lint/typecheck] pasan, y has probado a mano [caso].
Al terminar: resumen de cambios y riesgos en máximo 8 líneas.</code></pre>

<h2>5. Refactorizar con seguridad</h2>
<pre data-lang="prompt"><code>Refactoriza [función/clase] para [objetivo: menor complejidad, separar I/O, etc.].
Regla de oro: el comportamiento NO cambia.
1) Si no hay tests que cubran esto, escribe tests de caracterización primero
   y confirma que pasan sobre el código actual.
2) Haz cambios en pasos pequeños; ejecuta los tests tras cada paso.
3) Muéstrame el diff final y qué tests protegieron cada cambio.</code></pre>

<h2>6. Revisión de código (como revisor)</h2>
<pre data-lang="prompt"><code>Revisa el diff de la rama actual contra main.
Prioriza, en este orden: correctitud y casos borde, seguridad (inyección,
authz, secretos), concurrencia, rendimiento, mantenibilidad.
Salida: lista de hallazgos con severidad (bloqueante/importante/menor),
archivo:línea, por qué importa y arreglo sugerido. Si algo está bien, no lo comentes.
No hagas comentarios de estilo que un linter ya cubre.</code></pre>

<h2>7. Escribir tests para código existente</h2>
<pre data-lang="prompt"><code>Escribe tests para [función] en [framework de tests].
Cubre: camino feliz, bordes (vacío, null, límites), errores esperados y 1 caso de regresión de [bug].
Usa los helpers/fixtures existentes en [ruta]. Nada de mocks de lo que podemos usar real.
Ejecútalos. Si alguno falla, dime si es bug del código o del test antes de cambiar nada.</code></pre>

<h2>8. Documentar</h2>
<pre data-lang="prompt"><code>Escribe el README de [módulo] para alguien que se une al equipo.
Estructura: qué problema resuelve, cómo se usa (ejemplo ejecutable), arquitectura
(5 líneas + diagrama mermaid), decisiones no obvias y por qué, cómo ejecutar tests.
Solo documenta lo que verifiques en el código; no inventes comportamiento.</code></pre>

<h2>9. Migrar / actualizar dependencias</h2>
<pre data-lang="prompt"><code>Migrar [librería X vN] a [vN+1].
1) Lee la guía oficial de migración y lista los breaking changes que nos afectan (busca usos en el repo).
2) Propón un plan por fases con riesgo de cada una.
3) Ejecuta la fase 1 en una rama; los tests deben quedar en verde.
Detente y pregunta si encuentras un cambio de comportamiento sin cobertura de tests.</code></pre>

<h2>10. Optimizar una consulta SQL</h2>
<pre data-lang="prompt"><code>Esta consulta tarda [N s] con [volumen]:
[SQL]
Esquema e índices: [DDL]. Motor: [Postgres 15].
Dame: 1) interpretación del EXPLAIN (ANALYZE) que debo ejecutar, 2) causa probable,
3) reescritura o índice propuesto, 4) riesgo (locks, tamaño del índice, plan en producción).
No asumas estadísticas: dime qué medir para confirmar.</code></pre>

<h2>11. Diseño: comparar alternativas</h2>
<pre data-lang="prompt"><code>Necesito decidir cómo [problema]. Restricciones: [equipo, plazo, carga, stack].
Compara 3 enfoques en una tabla: complejidad, riesgo, costo operativo, reversibilidad,
cuándo falla. Recomienda uno y di qué dato cambiaría tu recomendación.
Escribe el resultado como ADR (contexto, decisión, consecuencias).</code></pre>

<h2>12. Mensaje de commit y descripción de PR</h2>
<pre data-lang="prompt"><code>Lee el diff staged. Escribe un commit en formato Conventional Commits
(tipo(scope): resumen ≤ 72 chars) y un cuerpo de 3–5 líneas con el POR QUÉ,
no el qué. Para el PR: contexto, cambios clave, cómo probarlo, riesgos y rollback.</code></pre>

<h2>13. Triage de un incidente en producción</h2>
<pre data-lang="prompt"><code>Síntoma: [errores/latencia], desde [hora], afecta a [alcance].
Datos: [logs/métricas pegados].
Dame: 1) línea de tiempo, 2) hipótesis con evidencia a favor/en contra,
3) mitigación inmediata reversible, 4) qué NO tocar ahora.
Distingue claramente hechos de suposiciones.</code></pre>

<h2>14. Regex, scripts y one-liners</h2>
<pre data-lang="prompt"><code>Necesito [objetivo] en [bash/python/sql].
Entrada de ejemplo: [3 casos reales, incluye uno raro]. Salida esperada: [...].
Explica cada parte en una línea y avísame de casos borde peligrosos (backtracking, locale, espacios).</code></pre>

<h2>15. Aprender un concepto nuevo</h2>
<pre data-lang="prompt"><code>Explícame [concepto] asumiendo que conozco [lo que ya sabes] pero no [lo nuevo].
Usa un ejemplo mínimo ejecutable en [lenguaje], luego un error común y cómo detectarlo.
Termina con 3 preguntas para comprobar que lo entendí; espera mi respuesta antes de corregir.</code></pre>

<h2>Cómo mejorar cualquier receta</h2>
<table>
<tr><th>Síntoma</th><th>Ajuste</th></tr>
<tr><td>Responde genérico</td><td>Añade contexto real: rutas, versiones, un ejemplo del estilo del repo.</td></tr>
<tr><td>Cambia cosas que no pediste</td><td>Añade "no modifiques X" y "lista los archivos antes de editar".</td></tr>
<tr><td>Dice "listo" sin probar</td><td>Incluye el comando de verificación y exige ver su salida.</td></tr>
<tr><td>Salida difícil de usar</td><td>Especifica formato: tabla, diff, JSON, longitud máxima.</td></tr>
<tr><td>Inventa APIs o rutas</td><td>"Si no lo encuentras en el repo o la doc, dilo; no lo inventes." + dale la doc.</td></tr>
</table>

<div class="lab"><h4>Laboratorio · Tu biblioteca de recetas</h4>
<p>Elige 5 recetas, aplícalas a tareas reales de esta semana y anota qué ajustaste en cada una. Guarda las versiones finales en <code>docs/prompts/</code> del repo (o como slash commands). Pásalas por el linter de prompts de arriba y comparte las dos mejores con el equipo.</p></div>
`,
quiz: [
  {q:'¿Por qué separar diagnóstico y arreglo al depurar?', o:['Para gastar más tokens','Para evitar parches que ocultan el síntoma y obligar a confirmar la causa','Porque el modelo no puede hacer ambos','No hay razón'], a:1, w:'Pedir hipótesis verificables primero reduce arreglos "plausibles pero erróneos".'},
  {q:'Antes de refactorizar código sin tests, lo primero es:', o:['Reescribirlo entero','Escribir tests de caracterización que pasen con el código actual','Borrar el código viejo','Pedir al modelo que adivine'], a:1, w:'Los tests de caracterización fijan el comportamiento actual y protegen el refactor.'},
  {q:'En un agente de código, para dar contexto lo mejor es:', o:['Pegar 20 archivos en el prompt','Indicar rutas y comandos y dejar que el agente los lea','No dar contexto','Usar solo adjetivos'], a:1, w:'El agente puede leer los archivos; tú aportas qué mirar y cómo verificar.'}
]
});
