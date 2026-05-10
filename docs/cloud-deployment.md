# Despliegue cloud-first con Vercel

Si prefieres hacerlo en la nube, no necesitas instalar `npm install`, Playwright ni `node_modules` en tu Windows para el primer despliegue. El flujo recomendado es: **GitHub → Vercel → variables de entorno → deploy automático**.

## 1. Subir el proyecto a GitHub sin depender del PC local

Tienes dos opciones:

### Opción A: desde GitHub en el navegador

1. Crea un repositorio en GitHub.
2. Sube los archivos del proyecto desde el botón **Add file → Upload files**.
3. Confirma que en la raíz del repo existan estos archivos:
   - `package.json`
   - `app/page.tsx`
   - `app/api/chat/route.ts`
   - `vercel.json`

### Opción B: desde una terminal cloud

Puedes usar GitHub Codespaces, Gitpod, Replit, StackBlitz WebContainers o una VM cloud. En ese entorno sí puedes ejecutar:

```bash
npm install
npm run build
npm run test:e2e
```

Esta opción evita los errores de rutas de PowerShell como copiar `PS C:\Users\carri>` dentro de la consola o ejecutar `npm install` fuera de la carpeta del proyecto.

## 2. Importar el repositorio en Vercel

1. Entra en Vercel.
2. Crea un proyecto nuevo con **Import Git Repository**.
3. Selecciona el repositorio de GitHub.
4. Deja que Vercel detecte **Next.js** automáticamente.
5. Antes del primer deploy, abre **Environment Variables** y añade:

| Variable | Valor |
| --- | --- |
| `OPENAI_API_KEY` | Tu clave secreta de OpenAI. |
| `OPENAI_MODEL` | Opcional; por defecto la app usa `gpt-5`. |

6. Pulsa **Deploy**.

Vercel instalará dependencias, compilará Next.js y publicará una URL tipo `https://tu-proyecto.vercel.app`.

## 3. Qué validaciones se hacen en cloud

El workflow de GitHub Actions del repo ejecuta:

```bash
npm install
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
```

Vercel ejecuta su propio build al importar el repo. Si falla, revisa la pestaña **Build Logs** del deployment. Si la variable `OPENAI_API_KEY` no está configurada, la app sigue funcionando en modo demo, pero no llamará al modelo real.

## 4. Deploy automático desde GitHub Actions

El repo incluye el workflow `Vercel Deploy`, que puede publicar en Vercel desde GitHub Actions cuando existan estos secretos:

- `VERCEL_TOKEN`
- `VERCEL_ORG_ID`
- `VERCEL_PROJECT_ID`

Puedes ejecutarlo manualmente desde **GitHub → Actions → Vercel Deploy → Run workflow** o dejar que se dispare al hacer `push` a `main`. La guía específica para que un agente lo configure y despliegue está en [`docs/agent-cloud-setup.md`](agent-cloud-setup.md).

## 5. Usar Vercel MCP en cloud

El proyecto ya incluye Vercel MCP en `.cursor/mcp.json` con esta URL:

```text
https://mcp.vercel.com
```

Vercel MCP es un servidor remoto con OAuth. Sirve para que un cliente compatible consulte documentación, gestione proyectos/deployments y revise logs. Debes autorizarlo con tu cuenta de Vercel desde el cliente MCP que uses.

Para Codex CLI, el registro equivalente es:

```bash
codex mcp add vercel --url https://mcp.vercel.com
```

## 6. Qué queda local y qué queda cloud

| Parte | Cloud-first recomendado | Local opcional |
| --- | --- | --- |
| Instalar dependencias | Vercel/GitHub Actions | `npm install` |
| Compilar | Vercel/GitHub Actions | `npm run build` |
| Pruebas Playwright | GitHub Actions o runner cloud | `npm run test:e2e` |
| Variables secretas | Vercel Environment Variables | `.env.local` |
| Deploy | Vercel conectado a GitHub | `npx vercel deploy --prod` |
| MCP Vercel | Remoto con OAuth | Config del cliente MCP |

## 7. Importante sobre “hacerlo todo en cloud”

Sí se puede hacer en cloud, pero hay dos límites importantes:

- **No subas `OPENAI_API_KEY` a GitHub**. Debe ir solo en Vercel Environment Variables o en secretos de GitHub Actions.
- **El bot no debe ejecutar acciones destructivas solo porque un usuario lo pida**. Para deploys, cambios de código, comandos o conexión a servicios externos, usa confirmación humana, roles, auditoría y allowlists.
