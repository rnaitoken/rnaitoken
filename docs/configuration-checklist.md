# Checklist para terminar la configuración

Este scaffold ya contiene la app, el endpoint de chat, configuración base de MCP, Playwright y Vercel. Si lo quieres hacer en cloud, empieza por [`docs/cloud-deployment.md`](cloud-deployment.md). Para dejarlo funcionando de punta a punta faltan estos pasos operativos fuera del repositorio.

## 1. Elegir flujo: cloud-first o local

**Recomendado para tu caso:** usa Vercel/GitHub y evita instalar dependencias en Windows. Sigue [`docs/cloud-deployment.md`](cloud-deployment.md).

Solo si vas a desarrollar en tu PC, instala dependencias localmente:

```bash
npm install
```

En Windows/PowerShell, asegúrate antes de estar dentro de la carpeta del proyecto; `Test-Path .\package.json` debe devolver `True` antes de ejecutar `npm install`. Si no encuentras la carpeta, busca `rnaitoken` con `Get-ChildItem -Path C:\Users\carri -Directory -Filter rnaitoken -Recurse -ErrorAction SilentlyContinue`.

Resultado esperado:

- Se crea `package-lock.json`.
- `node_modules/` queda instalado solo localmente.
- Los comandos `npm run build` y `npm run test:e2e` pueden ejecutarse.

> En este entorno el registry npm respondió `403 Forbidden`, por eso todavía no se pudo generar el lockfile ni validar la compilación localmente. Si te ocurre lo mismo, sigue [`docs/playwright-install-troubleshooting.md`](playwright-install-troubleshooting.md).

## 2. Configurar secretos

```bash
cp .env.example .env.local
```

En local, edita `.env.local`. En cloud, crea estas mismas variables en Vercel Project Settings → Environment Variables:

```bash
OPENAI_API_KEY=sk-proj_...
OPENAI_MODEL=gpt-5
```

No subas `.env.local` ni ninguna clave al repositorio. La app entra en modo demo si `OPENAI_API_KEY` no existe.

## 3. Ejecutar validaciones

En cloud, deja que GitHub Actions y Vercel ejecuten el build. En local, puedes ejecutar:

```bash
npm run build
npm run test:e2e
```

Si Playwright no tiene navegador instalado o falla `@playwright/test`, revisa [`docs/playwright-install-troubleshooting.md`](playwright-install-troubleshooting.md). Para instalar el navegador:

```bash
npx playwright install chromium
```

## 4. Registrar MCP en el cliente que vayas a usar

El archivo `.cursor/mcp.json` ya define servidores para:

- Playwright MCP.
- OpenAI Developer Docs MCP.
- Vercel MCP oficial.
- MCP local del proyecto en `http://localhost:3000/api/mcp`.

Para Codex CLI, registra los servidores equivalentes:

```bash
codex mcp add openaiDeveloperDocs --url https://developers.openai.com/mcp
codex mcp add playwright -- npx -y @playwright/mcp@latest
codex mcp add vercel --url https://mcp.vercel.com
```

Vercel MCP usa OAuth; tras registrarlo, el cliente debe abrir el flujo de login de Vercel para autorizar el acceso.

## 5. Conectar GitHub y Vercel

1. Crea o usa un repositorio de GitHub.
2. Sube la rama con estos cambios.
3. En Vercel, importa el repo como proyecto Next.js.
4. Configura estas variables en Vercel Project Settings → Environment Variables:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` opcional
5. Ejecuta el primer despliegue.

## 6. Completar seguridad antes de producción

Antes de permitir órdenes reales como terminal, archivos o deploys desde el bot, añade:

- Autenticación de usuarios.
- Roles y permisos persistentes por usuario.
- Auditoría de comandos y respuestas.
- Confirmación humana para acciones irreversibles.
- Allowlist de herramientas permitidas.
- Rate limiting y límites de coste por usuario/proyecto.
- Persistencia segura del historial si necesitas conversaciones entre sesiones.

## 7. Convertir `/api/mcp` en MCP completo

El endpoint actual es un placeholder útil para documentar y probar el concepto. Para producción, falta implementar el protocolo MCP completo con transporte HTTP streamable, validación de sesión y herramientas reales. Mantén las herramientas peligrosas desactivadas por defecto hasta que exista autorización y auditoría.
