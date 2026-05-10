# Qué puede configurar el agente en cloud

Puedo preparar el repositorio para desplegarse en cloud y dejar automatizado el deploy, pero no puedo entrar en tu cuenta personal de GitHub, Vercel u OpenAI sin credenciales/tokens autorizados. Para que el agente pueda hacer el despliegue por ti, necesitas proporcionar credenciales como secretos del entorno cloud, nunca pegarlas en el código ni en un chat público.

## Lo que ya queda automatizado en el repo

El workflow `.github/workflows/vercel-deploy.yml` permite desplegar desde GitHub Actions hacia Vercel. Funciona en dos casos:

- Automáticamente al hacer `push` a `main`.
- Manualmente desde GitHub Actions con **Run workflow** y eligiendo `production` o `preview`.

El workflow instala dependencias, trae la configuración del proyecto desde Vercel, compila con Vercel y publica el resultado precompilado.

## Secretos necesarios en GitHub Actions

Crea estos secretos en **GitHub → Settings → Secrets and variables → Actions → New repository secret**:

| Secreto | Para qué sirve |
| --- | --- |
| `VERCEL_TOKEN` | Token de Vercel para autorizar deploys desde GitHub Actions. |
| `VERCEL_ORG_ID` | ID del equipo/usuario de Vercel. |
| `VERCEL_PROJECT_ID` | ID del proyecto de Vercel conectado a esta app. |

La clave `OPENAI_API_KEY` debe configurarse en **Vercel Project Settings → Environment Variables**. También puedes añadir `OPENAI_MODEL` si quieres fijar un modelo distinto al valor por defecto.

## Cómo obtener los datos de Vercel

La forma más sencilla es importar primero el repositorio en Vercel una vez desde la web. Después:

1. Crea un token en Vercel Account Settings → Tokens.
2. En el proyecto de Vercel, revisa Project Settings para obtener el project/team scope.
3. Si usas Vercel CLI en un entorno cloud autorizado, `vercel link` genera `.vercel/project.json` con `orgId` y `projectId`; no subas esa carpeta al repo si contiene datos locales que no quieras compartir.

## Qué necesitaría para hacerlo yo directamente

Para que yo lo suba y configure sin que tú pulses los botones, el entorno donde ejecuto tendría que tener:

- Acceso de escritura al repositorio remoto de GitHub.
- `gh` autenticado o un `GITHUB_TOKEN` con permisos suficientes para crear/configurar el repo.
- `VERCEL_TOKEN`, `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`, o una sesión de Vercel ya autorizada.
- `OPENAI_API_KEY` configurada como variable de entorno en Vercel, no en el repositorio.

Sin esos permisos, puedo dejar el repo listo y el workflow creado, pero no puedo finalizar la conexión real con tus cuentas.

## Comprobación rápida después de configurar secretos

1. Ve a **GitHub → Actions → Vercel Deploy**.
2. Pulsa **Run workflow**.
3. Elige `preview` para probar o `production` para publicar.
4. Abre los logs del job y copia la URL que imprime `vercel deploy`.
5. En Vercel, confirma que `OPENAI_API_KEY` existe en Environment Variables antes de probar respuestas reales del bot.

## ChatGPT Plus y navegación autónoma

Con una suscripción de ChatGPT Plus puedes usar el modo agente cuando esté disponible en tu país y cuenta. Ese modo puede navegar por sitios web, rellenar formularios y usar herramientas conectadas, pero no significa que pueda completar todo sin intervención humana.

Para este proyecto, el uso correcto sería:

1. Abrir ChatGPT en modo agente.
2. Pedirle que entre en GitHub, cree o seleccione el repositorio y suba el proyecto.
3. Autorizar tú mismo el login, 2FA, OAuth o cualquier pantalla sensible.
4. Pedirle que entre en Vercel, importe el repositorio y configure el proyecto Next.js.
5. Pegar tú la `OPENAI_API_KEY` directamente en Vercel Environment Variables; no debe quedar escrita en el chat ni en archivos del repo.
6. Ejecutar el primer deploy y revisar los logs con el agente.
7. Si quieres despliegues posteriores automáticos, añadir los secretos de GitHub Actions y ejecutar el workflow `Vercel Deploy`.

Aunque el agente navegue de forma autónoma, debes mantener control humano en estos puntos:

- Inicios de sesión, OAuth, 2FA y captchas.
- Creación de tokens o claves API.
- Pagos, cambios de plan o compra de dominios.
- Acciones destructivas como borrar proyectos, repositorios, deployments o variables.
- Cualquier acción que exponga secretos, datos privados o permisos de escritura.

## Pasos mínimos que tienes que hacer tú

Si quieres hacerlo con ChatGPT Plus y navegador autónomo, prepara esto antes:

1. Tener cuenta de GitHub y Vercel.
2. Tener la clave de OpenAI lista para pegarla solo en Vercel.
3. Abrir ChatGPT, elegir modo agente y darle una instrucción concreta como:

```text
Quiero desplegar mi app Next.js rnaitoken en Vercel desde GitHub. Navega por GitHub y Vercel, crea/importa el repositorio, configura el proyecto como Next.js, espera a que yo autorice los logins y pídeme la OPENAI_API_KEY solo cuando estés en la pantalla segura de Environment Variables de Vercel. No pegues claves en el repositorio ni en el chat.
```

4. Revisar cada confirmación antes de aceptarla.
5. Guardar la URL final de Vercel y probar el chat.
