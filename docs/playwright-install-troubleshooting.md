# Solución para instalar `@playwright/test`

`@playwright/test` es un paquete público de npm. Si `npm install` devuelve `403 Forbidden`, normalmente no significa que el paquete no exista, sino que el entorno está bloqueando el acceso por una de estas causas:

- Registry privado o proxy corporativo con políticas que bloquean paquetes públicos o paquetes con scope `@playwright`.
- Variables de proxy mal configuradas (`HTTP_PROXY`, `HTTPS_PROXY`, `npm_config_http_proxy`, `npm_config_https_proxy`).
- Falta de autenticación si tu empresa obliga a usar un registry privado.
- Cache o configuración global de npm apuntando a un registry incorrecto.

## Instalación normal

En un entorno local sin bloqueo de red, ejecuta:

```bash
npm install
npx playwright install chromium
npm run build
npm run test:e2e
```

Si quieres instalar Playwright de forma explícita:

```bash
npm install --save-dev @playwright/test
npx playwright install --with-deps chromium
```

## Comandos para diagnosticar el `403`

```bash
npm config get registry
npm config get proxy
npm config get https-proxy
npm whoami
npm view @playwright/test version
```

Resultados esperados:

- `npm config get registry` debería devolver `https://registry.npmjs.org/` salvo que tu organización use un registry privado.
- `npm view @playwright/test version` debería devolver una versión, no `403`.
- Si `npm whoami` falla pero usas registry privado, inicia sesión con `npm login` o configura el token que te dé tu organización.

## Reset de configuración local de npm

Si el problema viene de configuración local, prueba:

```bash
npm config set registry https://registry.npmjs.org/
npm config delete proxy
npm config delete https-proxy
npm cache verify
npm install
```

Si estás en macOS/Linux y tienes variables de proxy heredadas, prueba temporalmente:

```bash
unset HTTP_PROXY HTTPS_PROXY http_proxy https_proxy npm_config_http_proxy npm_config_https_proxy
npm install
```

> Si tu red necesita proxy para salir a Internet, no lo elimines permanentemente. En ese caso pide que el proxy permita `https://registry.npmjs.org/`, `@playwright/test`, `playwright`, `playwright-core` y la descarga de navegadores de Playwright.

## Si usas registry privado

Configura el scope de Playwright para salir al registry público o pide a tu registry privado que sincronice estos paquetes:

```bash
npm config set @playwright:registry https://registry.npmjs.org/
npm install
```

Si el registry privado es obligatorio, tu administrador debe permitir o espejar:

- `@playwright/test`
- `playwright`
- `playwright-core`
- los binarios de navegador que descarga `npx playwright install chromium`

## Windows PowerShell: error `ENOENT` al buscar `package.json`

Si ves un error como este:

```text
npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open 'C:\Users\carri\package.json'
```

Significa que ejecutaste `npm install` desde tu carpeta de usuario (`C:\Users\carri`) y no desde la carpeta del repositorio. `npm install` debe ejecutarse donde exista el `package.json` del proyecto.

Primero entra en la carpeta donde clonaste o descargaste este repo. Ejemplos comunes:

```powershell
cd C:\Users\carri\rnaitoken
# o si está en Descargas
cd C:\Users\carri\Downloads\rnaitoken
# o si lo clonaste en Documents
cd C:\Users\carri\Documents\rnaitoken
```

### Si no sabes dónde está la carpeta `rnaitoken`

Si `cd C:\Users\carri\Downloads\rnaitoken` dice que la ruta no existe, primero busca la carpeta real del proyecto desde PowerShell:

```powershell
Get-ChildItem -Path C:\Users\carri -Directory -Filter rnaitoken -Recurse -ErrorAction SilentlyContinue
```

Cuando PowerShell muestre una ruta, entra usando el valor de `FullName`. Por ejemplo:

```powershell
cd "C:\Users\carri\OneDrive\Documentos\rnaitoken"
```

También puedes buscar directamente el `package.json` del proyecto:

```powershell
Get-ChildItem -Path C:\Users\carri -Filter package.json -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.FullName -like "*rnaitoken*" }
```

Si no aparece ningún resultado, significa que el repositorio todavía no está descargado o clonado en tu PC. En ese caso descarga el ZIP desde GitHub o clónalo con:

```powershell
git clone <URL_DEL_REPOSITORIO> C:\Users\carri\rnaitoken
cd C:\Users\carri\rnaitoken
```

Comprueba que estás en la carpeta correcta:

```powershell
Test-Path .\package.json
Get-ChildItem .\package.json
```

`Test-Path .\package.json` debe devolver `True`. Después ejecuta:

```powershell
npm install
npx playwright install chromium
npm run build
npm run test:e2e
```

Si ya ejecutaste `npx playwright install chromium` desde `C:\Users\carri`, los navegadores se descargaron en tu cache de usuario, pero las dependencias del proyecto todavía no quedaron instaladas. Aun así debes entrar en la carpeta del repo y ejecutar `npm install`.

## En Vercel o CI

En CI/Vercel, añade variables solo si tu organización las requiere:

- `NPM_TOKEN` para registry privado.
- `PLAYWRIGHT_BROWSERS_PATH=0` si quieres que los navegadores se instalen dentro del proyecto en el entorno de CI.

El workflow del repo instala Chromium con:

```bash
npx playwright install --with-deps chromium
```
