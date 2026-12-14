(window.COURSE = window.COURSE || []).push({
id: 'rag', part: '4 · Tool use, MCP y RAG', title: 'RAG: recuperación + generación', min: 45, level: 'Intermedio',
html: String.raw`
<p class="lead">El modelo no conoce tus documentos. RAG busca los fragmentos relevantes y se los entrega como contexto para que responda con fuentes reales.</p>

<h2>¿Cuándo usar RAG?</h2>
<table>
<tr><th>Enfoque</th><th>Úsalo cuando</th><th>Limitación</th></tr>
<tr><td><b>Pegar en contexto</b></td><td>Pocos documentos que caben en la ventana</td><td>Costo y ruido si es mucho</td></tr>
<tr><td><b>RAG</b></td><td>Base grande, cambia seguido, quieres citas</td><td>Calidad depende del retrieval</td></tr>
<tr><td><b>Búsqueda agéntica (grep/glob/tools)</b></td><td>Código y datos estructurados con buenos identificadores</td><td>Más vueltas del agente</td></tr>
<tr><td><b>Fine-tuning</b></td><td>Cambiar estilo/comportamiento estable</td><td>Mala opción para inyectar conocimiento cambiante</td></tr>
</table>
<div class="callout"><b class="t">Dato clave</b><p>Para <b>código</b>, los agentes modernos suelen rendir muy bien con búsqueda directa (grep, leer archivos) sin vectores. Reserva RAG vectorial para documentación, tickets, wikis y bases grandes de texto.</p></div>

<h2>Pipeline</h2>
<div class="flow"><span>Documentos</span><i>→</i><span>Limpieza</span><i>→</i><span>Chunking</span><i>→</i><span>Embeddings</span><i>→</i><span>Índice (vector + texto)</span></div>
<div class="flow"><span>Pregunta</span><i>→</i><span>Reescritura</span><i>→</i><span>Búsqueda híbrida</span><i>→</i><span>Reranking</span><i>→</i><span>Prompt con contexto</span><i>→</i><span>Respuesta con citas</span></div>

<h2>1. Chunking</h2>
<p>Trozos demasiado grandes diluyen la señal; demasiado pequeños pierden contexto. Punto de partida: 200–500 tokens con ~10–15% de solape, cortando por <b>estructura</b> (títulos, párrafos, funciones) antes que por tamaño fijo. Guarda metadatos (fuente, sección, fecha, permisos).</p>
<div class="widget" data-widget="chunker"></div>
<div class="callout tip"><b class="t">Contextual retrieval</b><p>Antepón a cada chunk una línea de contexto ("Del manual de facturación v3, sección Reembolsos") antes de indexar. Mejora mucho la recuperación de fragmentos ambiguos.</p></div>

<h2>2. Embeddings e índice</h2>
<p>Cada chunk se convierte en vector con un modelo de embeddings y se guarda en un índice vectorial (pgvector, Qdrant, etc.). Usa el <b>mismo</b> modelo para indexar y consultar. Si cambias de modelo, reindexas todo.</p>

<h2>3. Búsqueda híbrida + reranking</h2>
<ul>
  <li><b>Semántica</b> (vectores): entiende sinónimos y paráfrasis.</li>
  <li><b>Léxica</b> (BM25/full-text): imprescindible para códigos, IDs, nombres exactos, siglas.</li>
  <li><b>Híbrida</b>: combina ambas (p. ej. Reciprocal Rank Fusion).</li>
  <li><b>Reranker</b>: recupera 30–50 candidatos y un modelo reordena a los 5–10 mejores. Suele ser el mayor salto de calidad.</li>
</ul>

<h2>4. Implementación mínima (Python)</h2>
<pre data-lang="python"><code>import numpy as np, anthropic

def embed(textos: list[str]) -&gt; np.ndarray:
    """Sustituye por tu proveedor de embeddings (API o modelo local)."""
    ...

chunks = ["Los reembolsos se procesan en 5 días hábiles...", "..."]
vecs = embed(chunks)
vecs = vecs / np.linalg.norm(vecs, axis=1, keepdims=True)

def buscar(pregunta: str, k: int = 4):
    q = embed([pregunta])[0]
    q = q / np.linalg.norm(q)
    scores = vecs @ q                      # similitud coseno
    idx = np.argsort(-scores)[:k]
    return [(chunks[i], float(scores[i])) for i in idx]

def responder(pregunta: str) -&gt; str:
    ctx = "\n\n".join(f"&lt;fuente id=\"{i}\"&gt;{t}&lt;/fuente&gt;"
                      for i, (t, _) in enumerate(buscar(pregunta)))
    prompt = (f"Responde SOLO con la información de las fuentes. "
              f"Cita el id de la fuente usada. Si no está, di que no lo sabes.\n\n"
              f"{ctx}\n\nPregunta: {pregunta}")
    r = anthropic.Anthropic().messages.create(
        model="claude-sonnet-5-5", max_tokens=800,
        messages=[{"role": "user", "content": prompt}])
    return r.content[0].text</code></pre>

<h2>5. Prompt de generación</h2>
<ul>
  <li>Instruye a <b>responder solo con las fuentes</b> y a decir "no lo sé" si no está.</li>
  <li>Pide <b>citas</b> por fuente; verifica en código que las citas existen.</li>
  <li>Coloca los documentos al inicio y la pregunta al final.</li>
</ul>

<h2>6. Mejoras avanzadas</h2>
<div class="grid2">
  <div class="card"><h4>Query rewriting</h4><p>Reformula la pregunta (o genera varias) antes de buscar; resuelve referencias como "¿y eso cuánto cuesta?".</p></div>
  <div class="card"><h4>Agentic RAG</h4><p>Dale al agente una tool de búsqueda y deja que consulte varias veces, refine y decida cuándo ya tiene suficiente.</p></div>
  <div class="card"><h4>Filtros por metadatos</h4><p>Restringe por producto, versión, fecha y permisos del usuario antes de buscar.</p></div>
  <div class="card"><h4>Parent/child</h4><p>Busca con chunks pequeños, entrega al modelo el bloque padre más grande.</p></div>
</div>

<h2>7. Evaluar RAG (sin esto vuelas a ciegas)</h2>
<ol>
  <li>Construye un set de 30–100 preguntas reales con su fuente correcta.</li>
  <li><b>Retrieval</b>: recall@k y MRR — ¿aparece el documento correcto entre los primeros k?</li>
  <li><b>Generación</b>: fidelidad (¿se apoya en las fuentes?), completitud, citas correctas.</li>
  <li>Cambia una variable a la vez (tamaño de chunk, reranker, k) y compara.</li>
</ol>
<p>La mayoría de los fallos de RAG son fallos de <b>recuperación</b>, no del modelo: si el fragmento correcto no llega, ningún prompt lo arregla.</p>

<h2>8. Seguridad y permisos</h2>
<ul>
  <li>Aplica los <b>permisos del usuario</b> en la recuperación: nadie debe obtener vía chatbot lo que no podría abrir directamente.</li>
  <li>Los documentos indexados son <b>entrada no confiable</b>: pueden contener prompt injection.</li>
  <li>Cuidado con PII y datos sensibles en el índice.</li>
</ul>

<div class="lab"><h4>Laboratorio 12 · RAG sobre la documentación del equipo</h4>
<p>Indexa 20–50 documentos reales (wiki, ADRs, runbooks). Crea 30 preguntas con respuesta conocida. Mide recall@5 con (a) solo vectores, (b) híbrido, (c) híbrido + reranker. Elige configuración por datos, no por intuición.</p></div>
`,
quiz: [
  {q:'Un RAG da respuestas malas. ¿Qué revisas primero?', o:['Cambiar de modelo','Si los fragmentos correctos llegan al prompt (calidad del retrieval)','Subir temperatura','Alargar el prompt'], a:1, w:'La mayoría de fallos están en la recuperación.'},
  {q:'Para buscar IDs exactos y siglas necesitas especialmente:', o:['Solo embeddings','Búsqueda léxica (BM25) combinada','Más chunks','Un modelo mayor'], a:1, w:'Los embeddings fallan con tokens exactos; BM25 los cubre.'},
  {q:'Para inyectar conocimiento que cambia cada semana, lo mejor es:', o:['Fine-tuning mensual','RAG/contexto actualizado','Esperar a un modelo nuevo','Prompt gigante fijo'], a:1, w:'El conocimiento cambiante se recupera, no se entrena.'},
  {q:'Los permisos en RAG deben aplicarse:', o:['Nunca','En la recuperación, según el usuario que pregunta','Solo al final','Solo para admins'], a:1, w:'Si no, el chatbot filtra información a quien no debería verla.'}
]
});
