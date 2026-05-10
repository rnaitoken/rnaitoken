# RN AI Token · Internal Chat

Prototipo de app interna estilo mensajería para conversar con un bot conectado a OpenAI. La interfaz permite enviar prompts, definir permisos operativos y preparar una ruta de despliegue en Vercel.

> Nota: el diseño es una experiencia propia inspirada en chats modernos; no copia marcas ni assets oficiales de ChatGPT o WhatsApp.

## Stack

- Next.js App Router
- OpenAI Responses API mediante el SDK oficial de JavaScript
- Playwright para pruebas E2E
- Configuración MCP para Playwright, Vercel, docs de OpenAI y el endpoint local del proyecto
- Vercel como plataforma de despliegue

## Flujo cloud-first recomendado

Si quieres hacerlo en la nube y evitar instalar dependencias en Windows, usa el flujo **GitHub → Vercel → Environment Variables → Deploy**. La guía paso a paso está en [`docs/cloud-deployment.md`](docs/cloud-deployment.md).

## Desarrollo local opcional

```bash
npm install
cp .env.example .env.local
npm run dev
```

Configura `OPENAI_API_KEY` en `.env.local`. Si no existe, `/api/chat` responde en modo demo para poder validar la UI sin consumir API. No necesitas este flujo local para el primer despliegue si importas el repo directamente en Vercel.

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `OPENAI_API_KEY` | Clave secreta de OpenAI. Nunca debe subirse al repositorio. |
| `OPENAI_MODEL` | Modelo a usar. Por defecto: `gpt-5`. |

## MCP

El repo incluye `.cursor/mcp.json` con cuatro servidores:

- `playwright`: ejecuta `npx -y @playwright/mcp@latest` para automatizar navegador desde un cliente MCP compatible.
- `openaiDeveloperDocs`: usa el MCP de documentación oficial de OpenAI en `https://developers.openai.com/mcp`.
- `vercel`: usa el MCP oficial de Vercel en `https://mcp.vercel.com` para documentación, proyectos, deployments y logs con OAuth.
- `rnaitoken-local`: apunta a `http://localhost:3000/api/mcp`, un endpoint base para evolucionar herramientas propias.

Para Codex CLI, puedes registrar los servidores equivalentes:

```bash
codex mcp add openaiDeveloperDocs --url https://developers.openai.com/mcp
codex mcp add playwright -- npx -y @playwright/mcp@latest
codex mcp add vercel --url https://mcp.vercel.com
```

## Qué falta para terminar

La lista exacta de pasos pendientes está en [`docs/configuration-checklist.md`](docs/configuration-checklist.md). Si quieres evitar el setup local, empieza por [`docs/cloud-deployment.md`](docs/cloud-deployment.md): subir/importar el repo en GitHub, conectar Vercel, configurar `OPENAI_API_KEY`, desplegar y revisar logs. Si quieres que un agente haga el despliegue por ti, revisa [`docs/agent-cloud-setup.md`](docs/agent-cloud-setup.md) y configura los secretos necesarios. Si aun así haces instalación local y `npm install` falla con `403` al instalar `@playwright/test`, revisa [`docs/playwright-install-troubleshooting.md`](docs/playwright-install-troubleshooting.md).

## Despliegue en Vercel

1. Sube este repositorio a GitHub.
2. Importa el proyecto desde Vercel.
3. Añade `OPENAI_API_KEY` y, si quieres, `OPENAI_MODEL` en Project Settings → Environment Variables.
4. Despliega con el framework Next.js detectado automáticamente.

Para hacerlo sin depender de tu máquina local, sigue [`docs/cloud-deployment.md`](docs/cloud-deployment.md). Para desplegar desde GitHub Actions con un token de Vercel, usa el workflow `Vercel Deploy` descrito en [`docs/agent-cloud-setup.md`](docs/agent-cloud-setup.md).

También puedes usar la CLI:

```bash
npx vercel link
npx vercel env add OPENAI_API_KEY
npx vercel deploy --prod
```

## Seguridad operativa

- La UI de permisos solo informa al prompt del modelo; no concede por sí sola acceso real a terminal, archivos o despliegues.
- Las acciones destructivas o irreversibles deben pasar por confirmación humana explícita.
- Para herramientas MCP reales, implementa autorización, auditoría y allowlists antes de exponer operaciones sensibles.
