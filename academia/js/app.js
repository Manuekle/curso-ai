(function () {
  'use strict';
  const C = window.COURSE || [];
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const KEY = 'academia.v1';
  let state = { done: {}, quiz: {}, theme: null };
  try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
  const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  C.forEach((m, i) => { m.idx = i; m.plain = strip(m.html); m.text = (m.title + ' ' + m.plain).toLowerCase(); });

  /* ---------- tema ---------- */
  const root = document.documentElement;
  /* Sin elección explícita se sigue al sistema operativo (como Tokenómetro). */
  const sysDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const effTheme = () => state.theme || (sysDark && sysDark.matches ? 'dark' : 'light');
  const applyTheme = () => {
    if (state.theme === 'light' || state.theme === 'dark') root.dataset.theme = state.theme; else root.removeAttribute('data-theme');
    const cur = effTheme();
    $$('#themeSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === cur)));
  };
  applyTheme();
  $$('#themeSeg button').forEach(b => b.onclick = () => { state.theme = b.dataset.theme; applyTheme(); save(); });
  if (sysDark && sysDark.addEventListener) sysDark.addEventListener('change', applyTheme);
  $('#resetBtn').onclick = () => {
    if (confirm('¿Borrar todo el progreso y los resultados de los quizzes?')) { state.done = {}; state.quiz = {}; save(); buildNav(); route(); }
  };
  $('#menuBtn').onclick = () => document.body.classList.toggle('open');

  /* ---------- navegación ---------- */
  const currentId = () => (location.hash.match(/^#\/([\w-]+)/) || [])[1] || (C[0] && C[0].id);
  function buildNav() {
    const nav = $('#nav'); nav.innerHTML = '';
    let last = '';
    C.forEach(m => {
      if (m.part !== last) { const p = document.createElement('div'); p.className = 'part'; p.textContent = m.part; nav.appendChild(p); last = m.part; }
      const a = document.createElement('a');
      a.href = '#/' + m.id; a.dataset.id = m.id;
      a.innerHTML = '<span class="n">' + (m.idx ? String(m.idx).padStart(2, '0') : '·') + '</span><span class="t">' + m.title + '</span>' +
        (m.isNew ? '<span class="new">nuevo</span>' : '') + (state.done[m.id] ? '<span class="ck">✓</span>' : '');
      a.onclick = () => document.body.classList.remove('open');
      nav.appendChild(a);
    });
    const n = C.filter(m => state.done[m.id]).length;
    $('#progBar').style.width = (C.length ? n / C.length * 100 : 0) + '%';
    $('#progTxt').textContent = n + ' / ' + C.length;
    markActive();
  }
  function markActive() {
    const id = currentId();
    $$('#nav a').forEach(a => { const on = a.dataset.id === id; a.classList.toggle('active', on); if (on && a.scrollIntoView) { const r = a.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 20) a.scrollIntoView({ block: 'center' }); } });
  }

  function route() {
    const m = C.find(x => x.id === currentId()) || C[0];
    if (!m) return;
    document.title = m.title + ' · Academia de IA para Desarrollo';
    render(m); markActive(); window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  function render(m) {
    const prev = C[m.idx - 1], next = C[m.idx + 1];
    const el = $('#content');
    const circ = (x, dir) => x ? '<a class="circ" href="#/' + x.id + '" title="' + (dir === 'p' ? 'Anterior: ' : 'Siguiente: ') + x.title + '">' + (dir === 'p' ? '❮' : '❯') + '</a>' : '<span class="circ off">' + (dir === 'p' ? '❮' : '❯') + '</span>';
    el.innerHTML =
      '<div class="anim-in">' +
      '<div class="lesson-nav">' + circ(prev, 'p') + circ(next, 'n') + '</div>' +
      '<div class="crumb">' + m.part + (m.idx ? ' · Módulo ' + m.idx : '') + '</div>' +
      '<h1>' + m.title + '<span class="dot">.</span></h1>' +
      '<div class="meta"><span class="tag lvl">' + m.level + '</span><span class="tag">≈ ' + m.min + ' min</span>' + (m.quiz && m.quiz.length ? '<span class="tag">' + m.quiz.length + ' preguntas</span>' : '') + '</div>' +
      '<div class="card-wrap"><div id="body">' + m.html + '</div>' +
      (m.quiz && m.quiz.length ? '<section class="quiz"><h2>Autoevaluación</h2><div id="quiz"></div><div id="score" class="why"></div></section>' : '') +
      '<div class="donebar"><button class="btn primary" id="doneBtn"></button></div></div>' +
      '<div class="pager">' +
      (prev ? '<a href="#/' + prev.id + '"><small>← Anterior</small>' + prev.title + '</a>' : '<span></span>') +
      (next ? '<a class="next" href="#/' + next.id + '"><small>Siguiente →</small>' + next.title + '</a>' : '') +
      '</div></div>';
    const db = $('#doneBtn');
    const paint = () => { db.textContent = state.done[m.id] ? '✓ Completado · clic para desmarcar' : 'Marcar módulo como completado'; db.classList.toggle('primary', !state.done[m.id]); db.classList.toggle('done', !!state.done[m.id]); };
    paint();
    db.onclick = () => { state.done[m.id] = !state.done[m.id]; save(); paint(); buildNav(); };
    enhance(el); toc(el); widgets(el); quiz(m);
  }

  /* ---------- código: copiar + resaltado ligero ---------- */
  const KW = {
    py: 'def|class|return|import|from|as|if|elif|else|for|while|try|except|finally|with|lambda|raise|in|not|and|or|is|None|True|False|async|await|yield|pass',
    js: 'const|let|var|function|return|async|await|import|from|export|default|if|else|for|while|class|try|catch|finally|new|throw|typeof|of|in|true|false|null|undefined|type|interface'
  };
  function hl(code) {
    const lang = (code.parentElement.dataset.lang || '').toLowerCase();
    if (code.children.length) return;
    let cm = null, kw = null;
    if (/^(python|py)$/.test(lang)) { cm = '(?<=^|\\s)#[^\\n]*'; kw = KW.py; }
    else if (/^(ts|typescript|js|javascript|jsx|tsx)$/.test(lang)) { cm = '\\/\\/[^\\n]*'; kw = KW.js; }
    else if (/^(bash|sh|shell|yaml|yml|toml|dockerfile|env)$/.test(lang)) { cm = '(?<=^|\\s)#[^\\n]*'; }
    else if (/^(json|jsonc)$/.test(lang)) { cm = null; }
    else if (lang === 'sql') { cm = '--[^\\n]*'; kw = 'SELECT|FROM|WHERE|ORDER BY|LIMIT|CREATE|TABLE|INDEX|EXTENSION|IF NOT EXISTS|PRIMARY KEY|NOT NULL|DEFAULT|USING|ON|AS|GENERATED ALWAYS|STORED'; }
    else return;
    const re = new RegExp('(' + (cm || '(?!)') + ')|("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\')' + (kw ? '|\\b(' + kw + ')\\b' : ''), 'gm');
    code.innerHTML = esc(code.textContent).replace(re, (m, c, st) => c ? '<span class="tk-c">' + c + '</span>' : st ? '<span class="tk-s">' + st + '</span>' : '<span class="tk-k">' + m + '</span>');
  }
  function enhance(root) {
    $$('table', root).forEach(t => { if (t.parentElement.classList.contains('tbl')) return; const w = document.createElement('div'); w.className = 'tbl'; t.parentNode.insertBefore(w, t); w.appendChild(t); });
    $$('pre', root).forEach(pre => {
      const code = pre.querySelector('code'); if (code) hl(code);
      const b = document.createElement('button'); b.className = 'cp'; b.textContent = 'Copiar';
      b.onclick = () => { const txt = (code || pre).textContent; navigator.clipboard && navigator.clipboard.writeText(txt); b.textContent = 'Copiado'; setTimeout(() => b.textContent = 'Copiar', 1400); };
      pre.appendChild(b);
    });
  }
  function toc(root) {
    const t = $('#toc'); const hs = $$('h2', root);
    t.innerHTML = hs.length ? '<b>En esta página</b>' : '';
    hs.forEach((h, i) => {
      h.id = 'h' + i; const a = document.createElement('a'); a.href = '#/' + currentId(); a.textContent = h.textContent;
      a.onclick = e => { e.preventDefault(); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      t.appendChild(a);
    });
  }
  window.addEventListener('scroll', () => {
    const hs = $$('#content h2'); if (!hs.length) return;
    let cur = 0; hs.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) cur = i; });
    $$('#toc a').forEach((a, i) => a.classList.toggle('on', i === cur));
  }, { passive: true });
  $$('h2');

  /* ---------- quiz ---------- */
  function quiz(m) {
    if (!m.quiz || !m.quiz.length) return;
    const box = $('#quiz'); const st = state.quiz[m.id] = state.quiz[m.id] || {};
    const updScore = () => {
      const n = Object.keys(st).length, ok = Object.keys(st).filter(k => st[k] === m.quiz[k].a).length;
      $('#score').textContent = n ? 'Aciertos: ' + ok + ' de ' + m.quiz.length + ' · ' + n + ' respondidas' : '';
    };
    m.quiz.forEach((q, qi) => {
      const d = document.createElement('div'); d.className = 'q';
      d.innerHTML = '<p>' + (qi + 1) + '. ' + q.q + '</p>';
      const why = document.createElement('div'); why.className = 'why';
      const opts = q.o.map((txt, oi) => {
        const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = txt;
        b.onclick = () => { st[qi] = oi; save(); lock(); updScore(); };
        d.appendChild(b); return b;
      });
      const lock = () => {
        if (st[qi] === undefined) return;
        opts.forEach((b, oi) => { b.disabled = true; if (oi === q.a) b.classList.add('ok'); else if (oi === st[qi]) b.classList.add('no'); });
        why.innerHTML = q.w || ''; d.appendChild(why);
      };
      lock(); box.appendChild(d);
    });
    updScore();
  }

  /* ---------- búsqueda ⌘K ---------- */
  const sm = $('#sm'), sq = $('#sq'), sr = $('#sr'); let sIdx = 0, sList = [];
  const openS = () => { sm.classList.add('open'); sq.value = ''; drawS(); setTimeout(() => sq.focus(), 20); };
  const closeS = () => sm.classList.remove('open');
  function drawS() {
    const q = sq.value.trim().toLowerCase();
    sList = C.map(m => {
      if (!q) return { m, snip: '' };
      const inTitle = m.title.toLowerCase().includes(q), pos = m.text.indexOf(q);
      if (!inTitle && pos < 0) return null;
      let snip = '';
      if (pos >= 0) { const p = m.plain.toLowerCase().indexOf(q); if (p >= 0) snip = '…' + m.plain.slice(Math.max(0, p - 40), p + 80) + '…'; }
      return { m, snip, score: inTitle ? 0 : 1 };
    }).filter(Boolean).sort((a, b) => (a.score || 0) - (b.score || 0)).slice(0, 30);
    sIdx = 0; sr.scrollTop = 0;
    sr.innerHTML = sList.map((r, i) => '<a href="#/' + r.m.id + '" data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '"><span>' + r.m.title + (r.snip ? '<em>' + esc(r.snip) + '</em>' : '') + '</span><small>' + r.m.part.replace(/^\d · /, '') + '</small></a>').join('') || '<a><span>Sin resultados</span></a>';
    $$('a', sr).forEach(a => a.onclick = closeS);
  }
  const moveS = d => { const as = $$('a', sr); if (!as.length || !sList.length) return; sIdx = (sIdx + d + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('on', i === sIdx)); as[sIdx].scrollIntoView({ block: 'nearest' }); };
  sq.oninput = drawS;
  sq.onkeydown = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveS(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveS(-1); }
    else if (e.key === 'Enter' && sList[sIdx]) { location.hash = '#/' + sList[sIdx].m.id; closeS(); }
  };
  $('#sm .ov').onclick = closeS;
  $('#searchBtn').onclick = openS;
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); sm.classList.contains('open') ? closeS() : openS(); }
    else if (e.key === 'Escape') closeS();
    else if (!sm.classList.contains('open') && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.metaKey && !e.altKey) {
      const m = C.find(x => x.id === currentId()); const t = C[(m ? m.idx : 0) + (e.key === 'ArrowRight' ? 1 : -1)]; if (t) location.hash = '#/' + t.id;
    }
  });

  /* ---------- widgets ---------- */
  const W = {};
  function widgets(root) { $$('[data-widget]', root).forEach(el => { const f = W[el.dataset.widget]; if (f) f(el); }); }

  W.glossary = el => {
    const G = window.GLOSSARY || [];
    const cats = ['Todos'].concat(Array.from(new Set(G.map(g => g.c))));
    let cat = 'Todos';
    el.innerHTML = '<input type="search" placeholder="Buscar término…"><div class="chips"></div><div class="list"></div><div class="why"></div>';
    const inp = $('input', el), chips = $('.chips', el), list = $('.list', el), cnt = $('.why', el);
    const draw = () => {
      const q = inp.value.toLowerCase();
      const r = G.filter(g => (cat === 'Todos' || g.c === cat) && (g.t + ' ' + g.d).toLowerCase().includes(q)).sort((a, b) => a.t.localeCompare(b.t, 'es'));
      list.innerHTML = r.map(g => '<div class="gl-item"><b>' + g.t + '</b><small>' + g.c + '</small><div>' + g.d + '</div></div>').join('');
      cnt.textContent = r.length + ' término(s)';
    };
    cats.forEach(c => { const b = document.createElement('button'); b.className = 'chip' + (c === cat ? ' on' : ''); b.textContent = c; b.onclick = () => { cat = c; $$('.chip', chips).forEach(x => x.classList.toggle('on', x === b)); draw(); }; chips.appendChild(b); });
    inp.oninput = draw; draw();
  };

  W.cost = el => {
    const f = (id, l, v) => '<div><label>' + l + '</label><input type="number" data-k="' + id + '" value="' + v + '"></div>';
    el.innerHTML = '<h4>Calculadora de costo mensual (valores de ejemplo, edítalos)</h4><div class="row">' +
      f('inTok', 'Tokens de entrada por llamada', 20000) + f('outTok', 'Tokens de salida por llamada', 1500) +
      f('calls', 'Llamadas por día (todo el equipo)', 400) + f('days', 'Días hábiles/mes', 22) +
      f('pin', 'Precio entrada USD / 1M tok', 3) + f('pout', 'Precio salida USD / 1M tok', 15) +
      f('cache', '% entrada servida desde caché', 60) + f('cdisc', 'Descuento de caché sobre entrada (%)', 90) +
      '</div><div class="out" id="costOut"></div><div class="why">Los precios reales cambian: consulta la página oficial de tu proveedor. Lo importante es ver qué palanca pesa más.</div>';
    const calc = () => {
      const g = k => parseFloat($('[data-k=' + k + ']', el).value) || 0;
      const cached = g('cache') / 100, disc = g('cdisc') / 100;
      const inCost = g('inTok') / 1e6 * g('pin') * ((1 - cached) + cached * (1 - disc));
      const outCost = g('outTok') / 1e6 * g('pout');
      const per = inCost + outCost, month = per * g('calls') * g('days');
      $('#costOut', el).textContent = '≈ USD ' + month.toFixed(2) + ' / mes  ·  USD ' + per.toFixed(4) + ' por llamada';
    };
    $$('input', el).forEach(i => i.oninput = calc); calc();
  };

  W.chunker = el => {
    el.innerHTML = '<h4>Laboratorio de chunking</h4><label>Texto</label><textarea rows="5">El pool de conexiones reutiliza conexiones abiertas a la base de datos. Cada request toma una conexión del pool y la devuelve al terminar. Si el pool se agota, las requests esperan hasta el timeout configurado. Un pool demasiado grande satura la base de datos; uno demasiado pequeño genera colas. Se recomienda medir antes de ajustar.</textarea>' +
      '<div class="row"><div><label>Tamaño del chunk (palabras)</label><input type="number" id="cs" value="20"></div><div><label>Solapamiento (palabras)</label><input type="number" id="co" value="5"></div></div><div id="chunks" style="margin-top:10px"></div><div class="why" id="cinfo"></div>';
    const run = () => {
      const w = $('textarea', el).value.split(/\s+/).filter(Boolean);
      const size = Math.max(1, parseInt($('#cs', el).value) || 1), ov = Math.min(size - 1, Math.max(0, parseInt($('#co', el).value) || 0));
      const out = []; for (let i = 0; i < w.length; i += size - ov) { out.push(w.slice(i, i + size).join(' ')); if (i + size >= w.length) break; }
      $('#chunks', el).innerHTML = out.map((c, i) => '<span class="chunk"><em>chunk ' + (i + 1) + '</em>' + c + '</span>').join('');
      $('#cinfo', el).textContent = w.length + ' palabras → ' + out.length + ' chunks. Prueba tamaño 5 y 40: ¿qué pasa con las ideas cortadas a la mitad?';
    };
    $$('input,textarea', el).forEach(i => i.oninput = run); run();
  };

  W.agentloop = el => {
    const steps = [
      ['Usuario', 'Arregla el test que falla en tests/test_cart.py', 'Prompt'],
      ['Modelo', 'Piensa: necesito ver el error. Emite tool_use: run_tests()', 'Modelo'],
      ['Harness', 'Ejecuta run_tests() y captura la salida', 'Tool'],
      ['Tool result', 'FAILED test_total_with_discount: expected 90, got 100', 'Resultado'],
      ['Modelo', 'Piensa: el descuento no se aplica. tool_use: read_file("src/cart.py")', 'Modelo'],
      ['Harness', 'Lee el archivo y devuelve su contenido (se agrega al contexto)', 'Tool'],
      ['Modelo', 'Encuentra el bug. tool_use: edit_file(cart.py, aplicar descuento)', 'Modelo'],
      ['Harness', 'Pide permiso al usuario (si aplica) y aplica el edit', 'Tool'],
      ['Modelo', 'tool_use: run_tests()', 'Modelo'],
      ['Tool result', '1 passed', 'Resultado'],
      ['Modelo', 'Sin más tool_use, stop_reason = end_turn. Responde con resumen del cambio.', 'Fin']
    ];
    const nodes = ['Prompt', 'Modelo', 'Tool', 'Resultado', 'Fin'];
    el.innerHTML = '<h4>El loop del agente, paso a paso</h4><div class="loopnodes">' + nodes.map(n => '<span data-n="' + n + '">' + n + '</span>').join('') + '</div><div class="log"></div><div style="margin-top:12px;display:flex;gap:8px"><button class="btn primary" id="nx">Siguiente paso</button><button class="btn" id="rs">Reiniciar</button></div>';
    let i = 0; const log = $('.log', el);
    const nxt = () => {
      if (i >= steps.length) return;
      const s = steps[i++]; const d = document.createElement('div');
      d.innerHTML = '<span class="who">' + s[0] + '</span>' + esc(s[1]); log.appendChild(d); log.scrollTop = log.scrollHeight;
      $$('.loopnodes span', el).forEach(n => n.classList.toggle('on', n.dataset.n === s[2]));
    };
    $('#nx', el).onclick = nxt;
    $('#rs', el).onclick = () => { i = 0; log.innerHTML = ''; $$('.loopnodes span', el).forEach(n => n.classList.remove('on')); };
    nxt();
  };

  W.tokenizer = el => {
    el.innerHTML = '<h4>Estimador rápido de tokens</h4><label>Pega texto o código</label><textarea rows="5">function sum(a, b) { return a + b; }</textarea><div class="out" id="tk"></div><div class="why">Heurística: ~4 caracteres por token en inglés, ~3 en español y menos en código denso. Para números reales usa el tokenizador o el contador de tokens de tu proveedor.</div>';
    const run = () => { const t = $('textarea', el).value; $('#tk', el).textContent = '≈ ' + Math.ceil(t.length / 3.5) + ' tokens  ·  ' + t.length + ' caracteres'; };
    $('textarea', el).oninput = run; run();
  };

  /* NUEVO: linter de prompts — revisa los 6 bloques de un buen prompt */
  W.promptlint = el => {
    const rules = [
      ['Rol / contexto', /(eres un|actúa como|act as|you are|trabajamos en|stack|proyecto|contexto)/i, 'Dile quién es y en qué situación estás.'],
      ['Tarea concreta', /(añade|agrega|crea|escribe|refactoriza|corrige|arregla|explica|revisa|migra|genera|implementa|analiza|resume|extrae|write|fix|add|refactor|explain|review)/i, 'Empieza con un verbo claro y un resultado concreto.'],
      ['Datos / archivos', /(```|archivo|src\/|\.(ts|js|py|go|rb|java|sql|md)\b|error:|stack ?trace|log|esquema|schema|adjunto)/i, 'Pega o referencia el código, error o log real.'],
      ['Restricciones', /(no cambies|no uses|sin |solo |únicamente|debe |must|nunca|compatible|mantén|evita|límite|máx)/i, 'Di qué NO debe cambiar o qué estilo/librerías respetar.'],
      ['Formato de salida', /(formato|devuelve|responde con|salida|json|tabla|diff|lista|en \d+ (líneas|puntos|viñetas)|markdown)/i, 'Pide un formato exacto: diff, JSON, tabla, lista…'],
      ['Criterio de éxito', /(tests?|pasen|pase|verifica|criterio|hecho cuando|éxito|comando|lint|build|compila|npm |pytest)/i, 'Define cómo se verifica que terminó (comando o comportamiento).']
    ];
    el.innerHTML = '<h4>Linter de prompts</h4><label>Pega tu prompt y revisa qué bloques le faltan</label><textarea rows="6" placeholder="Ej: Eres un ingeniero backend senior en un monolito Rails. Añade paginación por cursor a GET /orders sin cambiar la API pública. Devuelve un diff y verifica que pase bundle exec rspec spec/orders."></textarea><div class="out" id="pl"></div><div id="plc"></div><div class="why">Heurística de palabras clave para entrenar el ojo: un prompt puede ser bueno sin cumplir todo, pero casi siempre falla por lo que le falta.</div>';
    const ta = $('textarea', el);
    const run = () => {
      const t = ta.value; let ok = 0;
      $('#plc', el).innerHTML = rules.map(r => { const hit = r[1].test(t); if (hit) ok++; return '<div class="check ' + (hit ? 'ok' : '') + '"><i>' + (hit ? '✓' : '·') + '</i><span><b>' + r[0] + '</b>' + (hit ? '' : ' — ' + r[2]) + '</span></div>'; }).join('');
      $('#pl', el).textContent = t.trim() ? ok + ' / ' + rules.length + ' bloques' : '';
    };
    ta.oninput = run; run();
  };

  /* NUEVO: presupuesto de contexto */
  W.ctxbudget = el => {
    const f = (id, l, v) => '<div><label>' + l + '</label><input type="number" data-k="' + id + '" value="' + v + '"></div>';
    el.innerHTML = '<h4>Presupuesto de la ventana de contexto (tokens)</h4><div class="row">' +
      f('win', 'Ventana total', 200000) + f('sys', 'System prompt + tools', 12000) + f('mcp', 'Definiciones de servidores MCP', 8000) +
      f('rules', 'CLAUDE.md / AGENTS.md', 2500) + f('hist', 'Historial de conversación', 40000) + f('files', 'Archivos y salidas de tools', 60000) + f('outr', 'Reserva para respuesta/razonamiento', 16000) +
      '</div><div class="meter" id="cm"></div><div class="legend" id="cl"></div><div class="out" id="co2"></div><div class="why" id="cw"></div>';
    const cols = { sys: 'var(--faint)', mcp: 'var(--blue)', rules: 'var(--green)', hist: 'var(--orange)', files: 'var(--purple)', outr: 'var(--red)' };
    const names = { sys: 'System+tools', mcp: 'MCP', rules: 'Reglas', hist: 'Historial', files: 'Archivos/tools', outr: 'Reserva salida' };
    const run = () => {
      const g = k => Math.max(0, parseFloat($('[data-k=' + k + ']', el).value) || 0);
      const win = g('win') || 1; const ks = Object.keys(cols); const used = ks.reduce((a, k) => a + g(k), 0);
      $('#cm', el).innerHTML = ks.map(k => '<i style="width:' + (Math.min(100, g(k) / win * 100)) + '%;background:' + cols[k] + '"></i>').join('');
      $('#cl', el).innerHTML = ks.map(k => '<span style="--c:' + cols[k] + '">' + names[k] + ' ' + Math.round(g(k) / win * 100) + '%</span>').join('');
      const pct = used / win * 100;
      $('#co2', el).textContent = Math.round(pct) + '% de la ventana usada · quedan ' + Math.max(0, win - used).toLocaleString('es') + ' tokens';
      $('#cw', el).textContent = pct > 100 ? 'Te pasaste de la ventana: la herramienta compactará o fallará. Recorta MCP, archivos o historial.' : pct > 70 ? 'Zona de riesgo: por encima de ~70% la calidad suele bajar (context rot). Compacta o abre sesión nueva.' : 'Margen sano. Mantén el contexto limpio igualmente: más no es mejor.';
    };
    $$('input', el).forEach(i => i.oninput = run); run();
  };

  /* NUEVO: simulador de enrutado de modelos (costo por tarea) */
  W.router = el => {
    const tasks = [['Clasificar tickets', 800, 20, 'small'], ['Resumir PR', 6000, 400, 'small'], ['Extraer JSON de facturas', 3000, 300, 'small'], ['Refactor multi-archivo', 40000, 4000, 'large'], ['Diseño de arquitectura', 25000, 3000, 'large'], ['Depurar bug complejo', 60000, 5000, 'large']];
    el.innerHTML = '<h4>Enrutado de modelos: ¿cuánto ahorras?</h4><div class="row"><div><label>Precio modelo pequeño (in/out USD por 1M)</label><input data-k="s" value="1 / 5"></div><div><label>Precio modelo grande (in/out USD por 1M)</label><input data-k="l" value="5 / 25"></div><div><label>Ejecuciones por tarea al mes</label><input type="number" data-k="n" value="500"></div></div><div id="rt" style="margin-top:12px"></div><div class="out" id="ro"></div><div class="why">Valores de ejemplo. Regla: el modelo pequeño hace el trabajo repetitivo y barato; el grande se reserva para lo que de verdad lo necesita. Valida con evals que la calidad no cae.</div>';
    const pr = s => (s.split('/').map(x => parseFloat(x) || 0));
    const run = () => {
      const s = pr($('[data-k=s]', el).value), l = pr($('[data-k=l]', el).value), n = parseFloat($('[data-k=n]', el).value) || 0;
      const c = (t, p) => (t[1] * p[0] + t[2] * p[1]) / 1e6 * n;
      let all = 0, routed = 0;
      $('#rt', el).innerHTML = '<table><tr><th>Tarea</th><th>Todo en grande</th><th>Enrutado</th></tr>' + tasks.map(t => { const a = c(t, l), r = c(t, t[3] === 'small' ? s : l); all += a; routed += r; return '<tr><td>' + t[0] + ' <code>' + t[3] + '</code></td><td>USD ' + a.toFixed(2) + '</td><td>USD ' + r.toFixed(2) + '</td></tr>'; }).join('') + '</table>';
      $('#ro', el).textContent = 'Ahorro ≈ ' + (all ? Math.round((1 - routed / all) * 100) : 0) + '%  ·  USD ' + all.toFixed(0) + ' → ' + routed.toFixed(0) + ' / mes';
    };
    $$('input', el).forEach(i => i.oninput = run); run();
  };

  buildNav(); route();
})();
