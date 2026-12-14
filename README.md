# Curso AI — agentes + RAG

Plataforma interactiva para preparar entrevistas técnicas de IA, agentes y RAG: manual de estudio completo, playground y 21 lecciones con ejemplos prácticos.

## Stack

- **Backend** — Node.js, Express, TypeScript, OpenAI SDK (RAG, agentes, LLM). Maneja subida y procesamiento de PDF, Word, Excel y documentos.
- **Frontend** — React 19, Vite 8, TypeScript, Tailwind CSS 4, shadcn/ui, React Router 7, GSAP.
- **Base de datos** — PostgreSQL.

## Estructura

```text
curso-ai/
├── server/           # API Express (RAG, agentes, LLM)
├── frontend/         # Aplicación React (Vite) + manual (src/content/doc.md)
├── .env.example      # Variables de entorno de referencia
└── package.json      # Scripts del monorepo
```

## Requisitos

- Node.js 20+
- Copiar `.env.example` a `.env` y completar la clave de API (OpenAI / proveedor LLM)

## Scripts

| Comando            | Descripción                          |
| ------------------ | ------------------------------------ |
| `npm install`      | Instala dependencias del backend     |
| `npm run dev`      | Backend + frontend juntos (dev)      |
| `npm run dev:api`  | Solo API (puerto 4000)               |
| `npm run dev:web`  | Solo frontend (Vite)                 |
| `npm run seed`     | Carga datos de ejemplo               |
| `npm run typecheck`| Typecheck del monorepo               |

El frontend reenvía `/api/*` a `http://localhost:4000` durante el desarrollo.

## Academia de IA para Desarrollo (`academia/`)

Curso estático en HTML/JS para el equipo de desarrollo: de fundamentos a agentes, MCP, RAG, ingeniería inversa, evals y seguridad. Mismo diseño que el resto de curso-ai (tokens, Saans, tema oscuro/claro). Sin build ni dependencias.

```bash
python3 -m http.server 5180 --directory academia   # abre http://localhost:5180
```

- 32 módulos en `academia/js/modules/` (uno por archivo, orden de carga en `academia/index.html`), con quiz, laboratorios y widgets interactivos.
- Glosario en `academia/js/glossary.js`; motor (router, búsqueda ⌘K, progreso en localStorage) en `academia/js/app.js`.
- Para añadir un módulo: crea `NN-id.js` con `window.COURSE.push({id, part, title, min, level, html, quiz})` y añádelo a `index.html`.

## Despliegue (Vercel)

El frontend se despliega como aplicación Vite: en Vercel, define **Root Directory** como `frontend` (framework preseleccionado, comando de build `npm run build`, output `dist`). El backend (API Express) se despliega por separado (Vercel Functions, Render o similar).