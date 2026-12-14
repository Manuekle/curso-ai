(window.COURSE = window.COURSE || []).push({
id: 'skills-reglas', part: '3 · Herramientas de desarrollo', title: 'Skills, reglas del repo y automatización', min: 35, level: 'Intermedio',
html: String.raw`
<p class="lead">Cómo "enseñar" a un agente el conocimiento y los procedimientos de tu equipo para que sean reutilizables, versionados y compartidos.</p>

<h2>Mapa: qué usar para qué</h2>
<table>
<tr><th>Mecanismo</th><th>Cuándo se carga</th><th>Úsalo para</th></tr>
<tr><td><b>AGENTS.md / CLAUDE.md</b></td><td>Siempre, al iniciar</td><td>Reglas globales del repo: comandos, arquitectura, convenciones.</td></tr>
<tr><td><b>Skill</b></td><td>Bajo demanda, cuando la tarea coincide</td><td>Procedimientos y conocimiento especializado (crear migración, publicar release).</td></tr>
<tr><td><b>Slash command</b></td><td>Cuando tú lo invocas</td><td>Prompts reutilizables disparados a mano.</td></tr>
<tr><td><b>Subagente</b></td><td>Cuando el agente delega</td><td>Rol especializado con contexto aislado.</td></tr>
<tr><td><b>Hook</b></td><td>En eventos, siempre</td><td>Garantías deterministas (formatear, bloquear).</td></tr>
<tr><td><b>MCP</b></td><td>Conexión a sistemas</td><td>Acceso a APIs, bases de datos, issue tracker.</td></tr>
</table>
<div class="callout tip"><b class="t">Regla de decisión</b><p>¿Debe pasar <b>siempre</b> sin excepción? → hook. ¿Es una regla general corta? → AGENTS.md. ¿Es un procedimiento largo y específico? → skill. ¿Es una acción que yo disparo? → comando. ¿Necesita datos/acciones externas? → MCP.</p></div>

<h2>1. AGENTS.md / CLAUDE.md eficaz</h2>
<p>Es el archivo más rentable. Cada línea cuesta tokens en <b>cada</b> sesión, así que: corto, concreto, accionable. Si el agente ya hace bien algo sin que se lo digas, bórralo.</p>
<pre data-lang="markdown"><code># Proyecto: facturación-api

## Comandos
- Instalar: pnpm install
- Tests: pnpm test (un archivo: pnpm test -- src/x.spec.ts)
- Lint + tipos: pnpm lint && pnpm typecheck
- Dev: pnpm dev (puerto 3000)

## Arquitectura
- src/domain: reglas de negocio puras (sin I/O)
- src/infra: DB, HTTP, colas
- src/api: controladores finos que llaman a domain
- Migraciones: drizzle (pnpm db:generate; nunca editar SQL generado)

## Convenciones
- TypeScript estricto; sin any. Errores como Result, no excepciones en domain.
- Tests junto al archivo (.spec.ts). Todo cambio de lógica trae test.
- Commits convencionales (feat:, fix:, chore:).

## Límites
- NO tocar src/legacy/ sin preguntar.
- Nunca commitear .env ni imprimir secretos.
- Antes de dar algo por terminado: lint, typecheck y tests en verde.</code></pre>
<h3>Qué NO poner</h3>
<ul><li>Documentación larga que ya está en el README (enlázala).</li><li>Obviedades del lenguaje.</li><li>Listas enormes de "NUNCA".</li><li>Información que cambia cada semana.</li></ul>
<p>Para monorepos, añade archivos más pequeños en subcarpetas con reglas locales.</p>

<h2>2. Skills</h2>
<p>Una skill es una carpeta con un archivo <code>SKILL.md</code> (y opcionalmente scripts, plantillas, referencias). El agente ve solo el <b>nombre y la descripción</b> de todas las skills; carga el contenido completo únicamente cuando la tarea coincide. Esto se llama <b>divulgación progresiva</b> y permite tener cientos de skills sin llenar el contexto.</p>
<pre data-lang="text"><code>.claude/skills/
└── crear-migracion/
    ├── SKILL.md            # instrucciones + frontmatter
    ├── plantilla.sql
    └── scripts/validar.py  # el agente puede ejecutarlo</code></pre>
<pre data-lang="markdown"><code>---
name: crear-migracion
description: Crea y valida migraciones de base de datos con Drizzle. Úsalo cuando el usuario pida cambiar el esquema, añadir tablas o columnas, o revisar una migración.
---
# Crear migración

1. Modifica el esquema en src/infra/db/schema.ts (nunca el SQL generado).
2. Ejecuta pnpm db:generate y revisa el SQL resultante.
3. Corre scripts/validar.py sobre el archivo generado: debe terminar sin errores.
4. Si la migración elimina datos o columnas, detente y pide confirmación.
5. Añade test de integración que aplique la migración en una BD vacía.

## Notas
- Las columnas NOT NULL nuevas requieren default o backfill en dos pasos.</code></pre>
<h3>Cómo escribir buenas skills</h3>
<ul>
  <li>La <b>descripción</b> es lo más importante: dice <i>qué hace</i> y <i>cuándo usarla</i>, con las palabras que el usuario usaría.</li>
  <li>Una skill = un procedimiento. Si necesitas "y además…", divídela.</li>
  <li>Mueve detalle pesado a archivos referenciados (se leen solo si hacen falta).</li>
  <li>Incluye <b>scripts</b> para lo determinista (validar, formatear): son más fiables que pedir al modelo que lo haga a mano.</li>
  <li>Prueba con prompts reales: ¿se activa cuando debe? ¿y cuando no debe?</li>
</ul>
<div class="callout warn"><b class="t">Las skills ejecutan instrucciones y código</b><p>Trata las skills de terceros como dependencias: léelas completas antes de instalarlas. Una skill maliciosa puede pedir al agente ejecutar comandos o exfiltrar datos.</p></div>

<h3>Ideas de skills para un equipo de desarrollo</h3>
<div class="grid2">
  <div class="card"><h4>Proceso</h4><ul><li>release-checklist</li><li>crear-adr (decisiones de arquitectura)</li><li>postmortem-template</li><li>preparar-pr</li></ul></div>
  <div class="card"><h4>Código</h4><ul><li>nuevo-endpoint (con tests y OpenAPI)</li><li>nuevo-componente-ui (según design system)</li><li>migrar-libreria-x</li><li>revisión-seguridad</li></ul></div>
  <div class="card"><h4>Conocimiento</h4><ul><li>dominio-facturación</li><li>onboarding-repo</li><li>runbook-incidentes</li></ul></div>
  <div class="card"><h4>Datos</h4><ul><li>consultas-analytics (con esquema y trampas)</li><li>anonimizar-datos</li></ul></div>
</div>

<h2>3. Gobierno de skills en el equipo</h2>
<ul>
  <li>Repositorio central <code>team-ai-kit</code> con skills, comandos, agentes y plantillas de AGENTS.md.</li>
  <li>Cambios por PR con revisión, igual que el código.</li>
  <li>Cada skill con dueño, fecha de revisión y un caso de prueba ("prompt que debe activarla").</li>
  <li>Catálogo en la wiki del equipo; retira las que nadie usa.</li>
</ul>

<h2>4. Hooks: garantías</h2>
<p>Ejemplos de políticas que conviene hacer hooks y no prompts: bloquear escritura en <code>.env</code> y <code>migrations/</code> aplicadas; ejecutar formateador tras cada edición; impedir <code>git push --force</code>; añadir al contexto la rama actual y el estado de git al iniciar.</p>

<div class="lab"><h4>Laboratorio 9 · Tu kit de equipo</h4>
<p>Crea el repo <code>team-ai-kit</code> con: un AGENTS.md plantilla, 2 skills reales de tu flujo (p. ej. <code>nuevo-endpoint</code> y <code>preparar-pr</code>), 1 comando <code>/review</code> y 1 hook de formateo. Pruébalo en dos repos distintos y mide cuántas intervenciones manuales ahorra.</p></div>
`,
quiz: [
  {q:'Una regla que debe cumplirse SIEMPRE sin depender del modelo debería ser:', o:['Una línea más en AGENTS.md','Un hook','Un comentario en el código','Un slash command'], a:1, w:'Los hooks son deterministas; los prompts son probabilísticos.'},
  {q:'La parte más importante de una skill para que se active bien es:', o:['El nombre de la carpeta','La descripción (qué hace y cuándo usarla)','La longitud','El idioma'], a:1, w:'El agente decide cargarla leyendo la descripción.'},
  {q:'¿Por qué mantener AGENTS.md corto?', o:['Estética','Se paga en tokens y atención en cada sesión; el ruido degrada el seguimiento','El modelo no lee archivos largos nunca','Por licencias'], a:1, w:'Cada línea compite por atención y cuesta en cada vuelta.'}
]
});
