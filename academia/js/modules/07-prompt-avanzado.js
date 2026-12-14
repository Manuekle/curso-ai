(window.COURSE = window.COURSE || []).push({
id: 'prompt-avanzado', part: '2 · Prompting y contexto', title: 'Prompting avanzado y salidas estructuradas', min: 40, level: 'Intermedio',
html: String.raw`
<p class="lead">Técnicas para tareas complejas y para integrar el modelo en código: ejemplos, razonamiento, encadenamiento, estructura y autocrítica.</p>

<h2>1. Few-shot: enseña con ejemplos</h2>
<p>De 2 a 5 ejemplos variados fijan formato, tono y criterio mejor que cualquier descripción. Incluye al menos un caso borde.</p>
<pre data-lang="prompt"><code>Clasifica el mensaje de commit en: feat | fix | chore | docs.

&lt;ejemplo&gt;
entrada: "corrige NPE al guardar perfil"
salida: fix
&lt;/ejemplo&gt;
&lt;ejemplo&gt;
entrada: "actualiza dependencias de dev"
salida: chore
&lt;/ejemplo&gt;

entrada: "añade endpoint de exportación CSV"
salida:</code></pre>

<h2>2. Etiquetas XML para estructurar</h2>
<p>Delimitar secciones evita que el modelo confunda instrucciones con datos y facilita referirse a ellas.</p>
<pre data-lang="prompt"><code>&lt;instrucciones&gt;
Resume el incidente en 5 bullets para un directivo no técnico.
&lt;/instrucciones&gt;

&lt;incidente&gt;
[pegar postmortem]
&lt;/incidente&gt;

&lt;formato&gt;
Impacto, causa raíz, resolución, prevención, siguiente paso.
&lt;/formato&gt;</code></pre>

<h2>3. Razonamiento: pensar antes de responder</h2>
<ul>
  <li><b>Chain-of-Thought</b>: "razona paso a paso antes de dar la respuesta final". Útil en lógica, depuración y diseño.</li>
  <li><b>Modelos con razonamiento nativo</b>: activa el modo/esfuerzo de razonamiento en vez de pedirlo en el prompt; evita sobre-instruir el "cómo pensar".</li>
  <li><b>Separa pensamiento y respuesta</b>: pide el análisis en una etiqueta y la respuesta final en otra para parsear solo lo necesario.</li>
</ul>

<h2>4. Prompt chaining: divide y vencerás</h2>
<p>Una tarea compleja en un solo prompt degrada la calidad. Encadena pasos con salidas intermedias verificables.</p>
<div class="flow"><span>Analizar requisitos</span><i>→</i><span>Proponer diseño</span><i>→</i><span>Validar contra restricciones</span><i>→</i><span>Implementar</span><i>→</i><span>Revisar</span></div>
<p>Ventajas: cada paso es depurable, puedes usar modelos distintos por paso y añadir <i>gates</i> (validaciones) entre ellos.</p>

<h2>5. Salidas estructuradas (JSON)</h2>
<p>Cuando el resultado lo consume código, no confíes en "responde en JSON". Usa el mecanismo de <b>structured output / tool use con schema</b> de tu API, y valida igualmente en tu lado.</p>
<pre data-lang="python"><code>from pydantic import BaseModel, ValidationError

class Ticket(BaseModel):
    categoria: str          # "bug" | "feature" | "soporte"
    prioridad: int          # 1-4
    resumen: str

def parsear(texto_modelo: str) -&gt; Ticket:
    try:
        return Ticket.model_validate_json(texto_modelo)
    except ValidationError as e:
        # reintenta pasando el error al modelo para que corrija
        raise</code></pre>
<div class="callout tip"><b class="t">Patrón de reintento con error</b><p>Si la validación falla, devuelve al modelo su salida + el mensaje de error y pide corregir. Suele resolverse en 1 reintento.</p></div>

<h2>6. Autocrítica y verificación</h2>
<pre data-lang="prompt"><code>1) Genera la solución.
2) Revísala contra esta lista: [casos borde, seguridad, compatibilidad].
3) Lista los fallos que encuentres y corrígelos.
4) Entrega solo la versión final y un resumen de lo que cambió en el paso 3.</code></pre>
<p>Más fuerte aún: <b>verificación externa</b> (ejecutar tests, linter, type-check) en vez de que el modelo se juzgue a sí mismo.</p>

<h2>7. System prompt vs. mensaje de usuario</h2>
<table>
<tr><th>System</th><th>Usuario</th></tr>
<tr><td>Rol, reglas permanentes, formato, límites, tono</td><td>La tarea concreta y sus datos</td></tr>
<tr><td>Estable → se puede cachear</td><td>Cambia en cada petición</td></tr>
</table>
<p>Un system prompt bueno es corto, claro y ordenado por prioridad. Evita listas interminables de "NUNCA": cada regla extra compite por atención.</p>

<h2>8. Ejemplo avanzado: prompt de agente de revisión</h2>
<pre data-lang="prompt"><code>Eres un revisor de seguridad de PRs para una API Node/TypeScript.

&lt;alcance&gt;
Solo revisa el diff. Busca: inyección (SQL/NoSQL/comandos), authz rotas,
secretos hardcodeados, SSRF, deserialización insegura, logs con PII.
&lt;/alcance&gt;

&lt;proceso&gt;
1. Lee el diff completo.
2. Por cada archivo modificado decide si toca datos externos o permisos.
3. Para cada sospecha, abre el código relacionado antes de concluir.
&lt;/proceso&gt;

&lt;salida&gt;
JSON: {"hallazgos":[{"archivo","linea","severidad","explicacion","fix"}],
"veredicto":"aprobar|cambios_requeridos"}
Solo reporta hallazgos de los que estés razonablemente seguro.
Si no hay, devuelve lista vacía; no inventes.
&lt;/salida&gt;</code></pre>

<h2>9. Anti-patrones</h2>
<ul>
  <li>Amenazas o mayúsculas gritando ("¡¡IMPORTANTE!!"): los modelos modernos ya siguen instrucciones; el énfasis excesivo causa sobre-aplicación.</li>
  <li>Prompts de 3 páginas copiados de internet sin entender cada línea.</li>
  <li>Pedir al modelo que "adivine" en vez de darle el dato.</li>
  <li>Sobre-ajustar a un solo ejemplo (el prompt funciona solo para ese caso).</li>
  <li>No versionar prompts: cambiar uno sin evals rompe cosas en silencio.</li>
</ul>

<div class="lab"><h4>Laboratorio 4 · Extractor estructurado</h4>
<p>Construye un script que reciba un texto libre de soporte y devuelva un objeto validado (categoría, prioridad, resumen). Pásale 10 mensajes reales anonimizados. Mide cuántos validan al primer intento y cuántos con reintento con error.</p></div>
`,
quiz: [
  {q:'Para que código consuma la salida del modelo lo más fiable es:', o:['Pedir "responde en JSON" y confiar','Usar structured output/tool schema y validar igualmente en tu lado','Usar temperatura alta','Parsear con regex'], a:1, w:'Schema + validación + reintento con error es el patrón robusto.'},
  {q:'La mejor forma de verificar que código generado funciona es:', o:['Que el modelo diga que está bien','Ejecutar tests/linters/type-check','Leerlo rápido','Regenerarlo 3 veces'], a:1, w:'Verificación externa y determinista > autocrítica del modelo.'},
  {q:'Prompt chaining sirve porque:', o:['Usa menos tokens siempre','Cada paso es más simple, depurable y validable','Evita usar herramientas','Elimina las alucinaciones'], a:1, w:'Dividir mejora calidad y permite gates entre pasos.'}
]
});
