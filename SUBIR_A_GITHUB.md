# Subir MoneyTrack a tu GitHub desde VS Code

## Preparación

1. Descomprime `MoneyTrack_GitHub.zip`.
2. En VS Code, abre la carpeta `MoneyTrack`, la que contiene `package.json`.
3. Debes tener Git instalado y una cuenta de GitHub. Para ejecutar la aplicación también necesitas Node.js 22.12 o posterior.

## Publicar el código

1. Abre Control de código fuente con Ctrl+Shift+G.
2. Pulsa **Inicializar repositorio / Initialize Repository**.
3. Revisa los archivos, pulsa **+** en Cambios para prepararlos y escribe `Primera versión de MoneyTrack` como mensaje. Pulsa **Confirmar / Commit**.
4. Pulsa Ctrl+Shift+P y busca **Publish to GitHub / Publicar en GitHub**.
5. Inicia sesión en tu cuenta de GitHub si VS Code te lo pide.
6. Pon `MoneyTrack` como nombre y elige **privado** o **público**. Si es público, cualquiera podrá ver el código.
7. Espera a que termine y pulsa **Open on GitHub / Abrir en GitHub**. Debes ver `src`, `public`, `package.json`, `package-lock.json`, `.gitignore` y el README.

No crees antes un repositorio vacío en la web para este procedimiento: Publish to GitHub lo crea por ti. Si ya tienes un repositorio MoneyTrack, conecta ese repositorio como remoto en vez de crear otro.

Si Git solicita identidad, abre la terminal de esta carpeta y configura tu nombre y correo de commits:

```sh
git config user.name "Wael Benessalih Bilal"
git config user.email "TU_CORREO_DE_COMMITS"
```

Sustituye el correo por el que uses en GitHub o por el correo privado noreply que aparece en sus ajustes. Estos comandos solo afectan a este proyecto. No se usa la contraseña de GitHub en comandos: sigue el inicio de sesión del navegador que abre VS Code.

## Ejecutar en tu ordenador

En Terminal > Nueva terminal, dentro de MoneyTrack:

```sh
npm ci
npm run dev
```

Abre la dirección local que imprima Vite. Es React: no se ejecuta abriendo index.html con doble clic. Detén el servidor con Ctrl+C.

## Actualizaciones

Guarda tus cambios, revísalos en Control de código fuente, prepáralos con +, crea un Commit con un mensaje y pulsa **Push / Enviar**. El ZIP contiene una instantánea del código; futuros cambios en la web alojada no llegan automáticamente a este repositorio de GitHub.

El archivo `.gitignore` excluye `node_modules`, `dist`, datos de entorno y temporales. `package-lock.json` sí debe subirse. Las finanzas que introduces en el navegador no forman parte del código exportado. No añadas tus copias JSON personales al repositorio.

## Diferencia entre código y web

Publicar el repositorio guarda tu código y su historial en GitHub. Para alojar una web con GitHub Pages u otro proveedor hace falta una configuración de despliegue adicional. Esta guía no cambia el alojamiento actual de MoneyTrack.

Fuentes oficiales:
- https://code.visualstudio.com/docs/sourcecontrol/quickstart
- https://code.visualstudio.com/docs/sourcecontrol/repos-remotes
