# HyperOS Gym

## [↓ Descargar versión para PC (ZIP)](https://github.com/ChavezSachun/HyperOS-Gym-Open/archive/refs/tags/v1.6.2-beta.1.zip)

## [↓ Descargar APK para Android](https://github.com/ChavezSachun/HyperOS-Gym-Open/releases/download/v1.6.2-beta.1/HyperOS-Gym-Public-1.6.2-beta.1.apk)

Las dos descargas corresponden a la **versión 1.6.2-beta.1**. El ZIP de PC contiene el código fuente y requiere Node.js 22 o posterior. El APK es el instalador firmado para Android.

Aplicación web y Android para planificar rutinas, registrar entrenamientos y consultar mediciones. Tus registros se guardan en el dispositivo.

<p align="center">
  <img src="public/logo.svg" alt="Logo de HyperOS Gym" width="112">
</p>

[Versión 1.6.2-beta.1](https://github.com/ChavezSachun/HyperOS-Gym-Open/releases/tag/v1.6.2-beta.1) · [Licencia MIT](LICENSE)

## Contenido

- [Primeros pasos en PC](#cómo-usarlo-en-pc) y [Android](#cómo-usarlo-en-android)
- [Registro de un entrenamiento](#registra-tu-primer-entrenamiento)
- [Referencias de ejercicios](#referencias-de-ejercicios)
- [Tecnologías y estructura](#tecnologías-y-estructura)
- [Desarrollo web](#desarrollo-web) y [Android](#android)
- [Seguridad de la compilación](#seguridad-de-las-herramientas-de-compilación)
- [Datos y conexiones](#datos-y-conexiones)
- [Hoja de ruta y contribuciones](#hoja-de-ruta)
- [Preguntas frecuentes](#preguntas-frecuentes)
- [Licencia y créditos](#créditos)

## Cómo usarlo en PC

1. En [Releases](https://github.com/ChavezSachun/HyperOS-Gym-Open/releases), abre **Assets** y descarga **Source code (zip)** y descomprímelo.
2. Instala **Node.js 22 o posterior**. Abre una terminal en la carpeta descomprimida que contiene `package.json`.
3. Ejecuta `npm ci` y luego `npm run dev`.
4. Abre en tu navegador la dirección local que muestra la terminal. Déjala abierta mientras usas la app.

El ZIP contiene el código fuente. Esta beta no incluye un instalador de escritorio. Si quieres llevar tus entrenamientos de un dispositivo a otro, exporta un respaldo JSON en **Ajustes → Datos** e impórtalo en el otro dispositivo.

## Cómo usarlo en Android

1. Abre el enlace **Descargar APK para Android** de arriba desde tu teléfono.
2. Abre el APK descargado y completa el diálogo de instalación de Android.
3. Abre **HyperOS Gym** y elige o crea una rutina.

Antes de desinstalar o de cambiar a una edición con otra firma, exporta tus registros desde **Ajustes → Datos**. Conserva por separado las fotos y los vídeos personales que quieras trasladar.

## Registra tu primer entrenamiento

1. Abre tu rutina activa e inicia la sesión del día.
2. Registra una serie, por ejemplo **8 repeticiones con 40 kg y RIR 2**. RIR 2 significa que estimas que podrías haber hecho dos repeticiones más.
3. Usa el temporizador de descanso y registra la siguiente serie.
4. Al terminar, abre el historial para consultar el rendimiento. En métricas puedes revisar el volumen, el 1RM estimado y las medidas corporales.

~~~mermaid
flowchart LR
    A[Elegir rutina] --> B[Iniciar sesión]
    B --> C[Registrar series]
    C --> D[Consultar el historial]
~~~

## Referencias de ejercicios

Puedes guardar las referencias disponibles por ejercicio, rutina activa, selección o catálogo. Las fotos y los vídeos personales se guardan en el dispositivo y quedan fuera del respaldo JSON. Puedes quitarlos desde la ficha. El restablecimiento de fábrica también los elimina.

## Tecnologías y estructura

| Área | Tecnología en esta beta |
| --- | --- |
| Interfaz | React 19.2.8, TypeScript 5.9.3 y Tailwind CSS 4.3.3 |
| Gráficos | Recharts 2.15.4 |
| Datos locales | IndexedDB con Dexie 4.4.5 y Cache Storage para referencias |
| Web y PWA | Vite 6.4.6 y Workbox |
| Android | Capacitor 8.6.3, Java, XML y Gradle |

~~~text
HyperOS-Gym/
├── android/       # Proyecto Android y verificación nativa
├── public/        # Iconos y logo
├── src/
│   ├── components/ # Rutinas, sesiones, catálogo, métricas y ajustes
│   ├── data/       # Catálogo, plantillas y datos de ejemplo
│   ├── db/         # Esquema de IndexedDB
│   ├── hooks/
│   ├── types/
│   └── utils/
├── package.json
├── LICENSE
└── THIRD_PARTY_NOTICES.txt
~~~

## Desarrollo web

Instala las dependencias del archivo de bloqueo con `npm ci` y ejecuta `npm run dev`. Para generar la versión web, usa `npm run build`.

Las compilaciones normal y de archivo único verifican los nombres y el contenido de los tres iconos de `public/`. Para cambiar un icono, revisa el recurso y actualiza su huella en `vite.public-assets.ts`. Guarda los respaldos personales fuera de esa carpeta.

## Android

Con el SDK de Android y el JDK compatibles con el proyecto, ejecuta `npm run apk:sync` y abre el directorio `android/` en Android Studio. Las versiones de producción requieren una llave de firma propia almacenada fuera de este directorio.

Antes de empaquetar, Gradle ejecuta `verifyNativeInputs` con Node.js. El control compara los archivos de `android/app/src/` con `android/app/approved-native-inputs.json`, comprueba la configuración generada por Capacitor y coteja los recursos web sincronizados con `dist/`. Si se modifica un recurso nativo, revisa su contenido antes de actualizar la huella SHA-256. Para XML y Java calcula la huella con finales de línea LF. Un cambio de plugins o del formato de salida web también requiere revisar las reglas de `verify-native-inputs.mjs`.

## Seguridad de las herramientas de compilación

En esta beta, el CLI de Capacitor 8.6.3 usa tar 7.5.24 para extraer sus plantillas Android durante la sincronización. El archivo de la plantilla Cordova procede del paquete instalado del CLI. La restauración de entrenamientos en Ajustes lee archivos JSON. El aviso alto afecta al equipo que ejecuta la herramienta de extracción.

Instala con `npm ci` desde el lock revisado, usa las plantillas incluidas en el CLI y ejecuta la compilación con una cuenta de usuario sin privilegios elevados. Evita sustituir las plantillas por archivos de origen desconocido. Estas medidas reducen la exposición. La corrección sigue pendiente de una versión compatible de Capacitor que admita un tar corregido.

El 3 de diciembre de 2026, `npm audit` señaló cuatro paquetes: tar (alto), glob, minimatch y workbox-build (moderados). Workbox usa glob para seleccionar los archivos de la PWA durante la compilación. Al actualizar estas herramientas, repite la auditoría y comprueba la generación del service worker y la sincronización Android. [Aviso sobre la extracción de archivos](https://github.com/advisories/GHSA-mhqm-9wj8-w7r4)

## Datos y conexiones

En Android, la app excluye sus datos de las copias automáticas en la nube y de la transferencia del sistema entre teléfonos. En Ajustes → Datos puedes copiar o pegar el respaldo como texto y exportar o importar un archivo JSON. Al exportar en Android, elige el destino en el selector de archivos. Guarda una copia fuera del teléfono. Para recuperarlo en otro dispositivo, importa ese archivo desde Ajustes. Ese archivo puede contener tu perfil, mediciones y entrenamientos. La interfaz usa fuentes remotas. Los enlaces multimedia añadidos a ejercicios personalizados pueden solicitar contenido a sus proveedores.

## Hoja de ruta

- [x] Beta privada con ZIP para PC y APK firmado para Android.
- [ ] Ampliar las referencias con recursos propios o con permisos confirmados.
- [ ] Preparar una guía rápida y capturas con datos ficticios.
- [ ] Verificar el manejo de medios en el próximo APK candidato.
- [ ] Revisar avisos de dependencias antes de abrir el repositorio.

## Cómo contribuir

Si tienes acceso al repositorio, describe el problema con la versión, la plataforma, los pasos y el resultado observado. Usa datos ficticios. Para un cambio de código, abre un pull request desde una rama corta e indica qué verificaste. Los pasos están en la [guía de contribución](CONTRIBUTING.md). Para reportes de seguridad, consulta la [política de seguridad](SECURITY.md).

## Preguntas frecuentes

<details>
<summary>¿Puedo registrar entrenamientos sin conexión?</summary>

Sí. El registro es local. Descargar referencias por primera vez requiere conexión y depende de los recursos disponibles.

</details>

<details>
<summary>¿Cómo traslado mis registros a otro dispositivo?</summary>

Exporta el JSON en **Ajustes → Datos** e impórtalo desde el mismo apartado en el otro dispositivo. Guarda el JSON en un lugar privado y conserva por separado las fotos y los vídeos personales.

</details>

## Créditos

El código propio de HyperOS Gym usa la licencia MIT. Los avisos y condiciones de los componentes externos también se pueden leer sin conexión en **Ajustes → Datos → Licencias y créditos**. [Licencia del proyecto](LICENSE) · [Avisos de terceros](THIRD_PARTY_NOTICES.txt)

Al incorporar código, datos o imágenes de otro repositorio, anota el origen, la versión o revisión y la licencia, conserva los avisos originales y comprueba los permisos específicos de sus recursos multimedia.

- Base visual anatómica adaptada de [MuscleMap](https://github.com/melihcolpan/MuscleMap).
- El catálogo reconoce a [free-exercise-db](https://github.com/yuhonas/free-exercise-db) como fuente de datos. Esta edición se distribuye sin sus fotografías. [Procedencia de las fotografías](https://github.com/wrkout/exercises.json/blob/master/CONTRIBUTING.md#exercise-images)
- Los créditos del proyecto también identifican [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) como referencia para los datos. Sus GIF y miniaturas de Gym visual tienen condiciones propias. [Aviso del proveedor](https://github.com/hasaneyldrm/exercises-dataset/blob/main/NOTICE.md)
