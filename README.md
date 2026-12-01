# Isleta Ayuda

Isleta Ayuda es una aplicación web para encontrar recursos y servicios de apoyo en La Isleta. Desde el navegador se pueden buscar recursos, filtrarlos por categoría y consultar la información de contacto disponible.

## Tabla de contenidos

1. [Información general, objetivo y estado](#información-general-objetivo-y-estado)
2. [Tecnologías utilizadas](#tecnologías-utilizadas)
3. [Instalación y ejecución local](#instalación-y-ejecución-local)
4. [Funcionalidades implementadas](#funcionalidades-implementadas)
5. [Accesibilidad, diseño adaptable y temas](#accesibilidad-diseño-adaptable-y-temas)
6. [Prototipado y capturas](#prototipado-y-capturas)
7. [PWA, imágenes y funcionamiento sin conexión](#pwa-imágenes-y-funcionamiento-sin-conexión)
8. [Pruebas automáticas y resultados de Lighthouse](#pruebas-automáticas-y-resultados-de-lighthouse)
9. [Colaboración y gestión en GitHub](#colaboración-y-gestión-en-github)
10. [Preguntas frecuentes](#preguntas-frecuentes)
11. [Backend y documentación relacionada](#backend-y-documentación-relacionada)

## Información general, objetivo y estado

El objetivo del proyecto de DAD es facilitar que cualquier persona encuentre servicios de apoyo en el barrio sin tener que registrarse para consultar el listado. React presenta la interfaz, Spring Boot expone la API y MariaDB guarda los datos.

El frontend ya permite consultar el catálogo, gestionar una cuenta y acceder al centro de ayuda. La ruta `/recursos/:id` muestra actualmente el identificador del recurso. La información disponible se consulta en las tarjetas del listado.

## Tecnologías utilizadas

| Tecnología | Uso |
| --- | --- |
| React, JavaScript y CSS | Componentes, interacción y diseño de la interfaz |
| React Router | Navegación y parámetros de búsqueda |
| Vite y npm | Desarrollo local, dependencias y compilación |
| Spring Boot, Spring Security y MariaDB | API REST, autenticación JWT y persistencia |
| HelpNDoc | Generación del centro de ayuda en HTML |
| Vite PWA y Workbox | Instalación y precaché de la aplicación |
| Node Test Runner, jsdom, Playwright y ESLint | Pruebas automáticas y revisión del código |

## Instalación y ejecución local

1. Descarga el repositorio del frontend y abre una terminal en la carpeta que contiene `package.json`.
2. Instala Node.js 24.15 o posterior de la serie 24, con npm. Esa serie cubre los requisitos del proyecto y de las herramientas de pruebas.
3. Para consultar datos reales y usar la cuenta, prepara MariaDB y arranca Spring Boot en `http://localhost:8080`. Consulta la documentación del backend para configurar la conexión y las variables de autenticación. La portada y la ayuda también se pueden abrir con el frontend solo.
4. Instala las dependencias del archivo de bloqueo y arranca Vite.

   ```sh
   npm ci
   npm run dev
   ```

5. Abre la dirección que indica Vite, normalmente `http://localhost:5173`. En PowerShell puedes usar `npm.cmd` si la política de ejecución bloquea `npm.ps1`.

Por defecto se usa `/api` y Vite reenvía esas peticiones a `http://localhost:8080`. Si la API está en otro origen, copia [`.env.example`](.env.example) a `.env.local` y cambia `VITE_API_URL`. Incluye el prefijo `/api` en la URL base. Configura CORS en el backend para que acepte el origen del frontend y reinicia Vite tras cambiar las variables. Las variables `VITE_` son públicas y deben contener solo configuración pública.

Para previsualizar el build de producción:

```sh
npm run build
npm run preview -- --host localhost --port 4173 --strictPort
```

Abre `http://localhost:4173`. En un despliegue, sirve `dist/` por HTTPS, configura un proxy para `/api` o define `VITE_API_URL` antes de compilar. El servidor debe devolver `index.html` para las rutas de React y servir la API, HelpNDoc y `sw.js` por sus rutas correspondientes.

## Funcionalidades implementadas

| Ruta | Funcionalidad |
| --- | --- |
| `/` | Buscador y accesos por categoría |
| `/recursos` | Listado público obtenido mediante `GET /api/recursos`. Se puede buscar por nombre o descripción, filtrar por categoría y combinar ambos criterios |
| `/registro` y `/login` | Registro de cuenta e inicio de sesión con JWT |
| `/perfil` | Consulta de nombre, correo y rol. Permite cambiar el nombre y cerrar sesión |
| `/ayuda` | Cinco temas de HelpNDoc con índice de contenidos, palabras clave y buscador. Se puede abrir la documentación a página completa |

La búsqueda y la categoría se guardan en la URL mediante los parámetros `q` y `categoria`. Las tarjetas muestran las categorías, la organización y los datos de contacto cuando están disponibles.

Tras el login, React consulta `GET /api/auth/me` con `Authorization: Bearer <token>`. El cambio de nombre se guarda en el backend mediante `PUT /api/auth/me/nombre`. El JWT vive en memoria. Al recargar, cerrar sesión, caducar el token o recibir un `401` al consultar el perfil, hay que volver a iniciar sesión.

## Accesibilidad, diseño adaptable y temas

- Navegación inferior en móvil y cabecera en escritorio. La cuadrícula del listado se adapta al ancho de pantalla.
- Formularios con etiquetas, controles que se pueden usar con teclado e indicadores de foco. Los avisos de conexión, errores y resultados se anuncian mediante regiones de estado o alerta.
- Ilustraciones de recursos con texto alternativo descriptivo e iframe de ayuda con título accesible.
- Modo claro y oscuro en la interfaz React. La preferencia del tema se conserva en el navegador.

## Prototipado y capturas

Estas capturas muestran la aplicación en uso. 

**Prototipo interactivo:** [Ver diseño de Isleta Ayuda en Figma](https://www.figma.com/proto/jFZvacuiHO6zBp27or2ibS/Isleta_Ayuda_Prot?node-id=2-3&t=aSEiXoBh0usChkFp-1)

![Inicio móvil de Isleta Ayuda](documentacion/capturas/inicio.png)

*Inicio móvil con buscador y accesos por categoría.*

![Listado de recursos con filtros e ilustraciones](documentacion/capturas/recursos.png)

*Listado con controles de búsqueda y categoría y tarjetas ilustradas.*

![Pantalla del perfil de usuario](documentacion/capturas/perfil.png)

*Perfil con los datos de la cuenta y la opción de editar el nombre.*

![Centro de ayuda de Isleta Ayuda generado con HelpNDoc](documentacion/capturas/ayuda.png)

*Documentación de HelpNDoc integrada en el centro de ayuda.*

![Interfaz de Isleta Ayuda en modo oscuro](documentacion/capturas/modo-oscuro.png)

*Aspecto de la aplicación con el tema oscuro activado.*

## PWA, imágenes y funcionamiento sin conexión

El build incluye un manifest en español con modo independiente, iconos PNG de 192 y 512 píxeles y un icono adaptable de 512 píxeles. Workbox genera el Service Worker y precarga los archivos de la interfaz, los iconos, las imágenes WebP y la documentación de HelpNDoc.

El logotipo optimizado conserva su transparencia y pesa aproximadamente 11 kB. Las tarjetas eligen ilustraciones WebP locales según la categoría o el contenido del recurso. Usan carga diferida y una imagen genérica local cuando falla la carga o no hay una coincidencia.

Después de abrir la aplicación con conexión y completar la instalación del Service Worker, se puede navegar por la interfaz y consultar la ayuda sin conexión. **El listado de la API, la autenticación y el perfil requieren conexión.** Las peticiones de API usan la red con `cache: "no-store"`. Cache Storage guarda archivos estáticos y excluye las respuestas de la API y el JWT.

Para comprobarlo, abre la vista previa en Chrome, confirma en **Application → Service Workers** que el worker está activo y recarga para que controle la pestaña. Activa **Offline** en **Network** y abre `/ayuda` y `/recursos?q=ayuda&categoria=alimentacion`. La ayuda debe seguir disponible. Recursos debe conservar la interfaz y los parámetros y mostrar el error de conexión con la opción de reintentar.

## Pruebas automáticas y resultados de Lighthouse

| Comando | Comprobación |
| --- | --- |
| `npm run lint` | Análisis del código con ESLint |
| `npm test` | Pruebas de autenticación, edición del perfil, búsqueda, filtros y recursos |
| `npm run build` | Compilación de producción y generación de la PWA |
| `npm run test:pwa` | Pruebas en Chrome de instalación, navegación offline, ayuda, imágenes, diseño móvil y ausencia de datos privados en caché |

Para `npm run test:pwa` necesitas Chrome instalado y el puerto `4173` libre. Playwright compila el proyecto y arranca su propio servidor. Las pruebas que necesitan respuestas de la API usan datos simulados.

Resultados de Lighthouse en modo móvil sobre el build local de producción. Puntuaciones sobre 100.

| Página | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Inicio (`/`) | 100 | 100 | 100 | 92 |
| Recursos (`/recursos`) | 100 | 100 | 100 | 92 |
| Ayuda (`/ayuda`) | 98 | 100 | 100 | 91 |

## Colaboración y gestión en GitHub

El código se organiza en dos repositorios, uno para el frontend y otro para el backend. El tablero de DAD centraliza el seguimiento de las tareas. [Repositorio del frontend](https://github.com/Erik2007-bot/isleta-ayuda-web) · [GitHub Projects DAD](https://github.com/users/Erik2007-bot/projects/1/views/1)

Para colaborar, relaciona cada cambio con su tarea del tablero, trabaja en una rama propia y describe en la pull request qué has cambiado y cómo lo has comprobado.

## Preguntas frecuentes

### ¿Necesito una cuenta para consultar recursos?

El catálogo y el centro de ayuda son públicos. La cuenta se usa para acceder al perfil y modificar el nombre.

### ¿Por qué aparece un error al cargar recursos?

Comprueba que Spring Boot está arrancado, que puede conectarse a MariaDB y que `VITE_API_URL` o el proxy apuntan a la API correcta. Cuando vuelva a estar disponible, pulsa **Volver a intentar**.

### ¿Por qué se cierra la sesión al recargar?

El JWT se guarda en memoria. El nombre modificado se guarda en el backend y vuelve a aparecer al iniciar sesión.

### ¿Por qué no se instala la PWA con el servidor de desarrollo?

El Service Worker está desactivado en `npm run dev`. Usa un build de producción con `npm run preview` en localhost para probar la instalación y la carga sin conexión.

## Backend y documentación relacionada

- [Repositorio del backend](https://github.com/Erik2007-bot/isleta-ayuda-backend), con la implementación de Spring Boot y la documentación de autenticación y del modelo de datos.
- [Documentación de usuario de HelpNDoc](public/ayuda-helpndoc/index.html), disponible desde `/ayuda` cuando la aplicación está en ejecución.
- [Configuración de ejemplo del frontend](.env.example) y [configuración de Vite y de la PWA](vite.config.js).

**Resumen de la entrega final de DAD:** [Consultar resumen.md](resumen.md)