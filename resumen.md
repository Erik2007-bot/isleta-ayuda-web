# Isleta Ayuda · Resumen final de DAD

## Objetivo del proyecto

Isleta Ayuda es una aplicación web que facilita la búsqueda de servicios y recursos de apoyo en La Isleta. El catálogo es público. La interfaz está hecha con React y Vite y consulta una API de Spring Boot que obtiene los datos de MariaDB.

## Funcionalidades implementadas

- Navegación adaptable a móvil y escritorio, con modos claro y oscuro. El navegador recuerda el tema elegido.
- Buscador por nombre o descripción y filtro por categoría. Ambos se pueden combinar y se conservan en la URL.
- Tarjetas con ilustraciones WebP locales que se eligen según la categoría o el contenido del recurso, con una imagen genérica de reserva.
- Registro e inicio de sesión con JWT. El perfil permite consultar el nombre, el correo y el rol, además de guardar cambios en el nombre. El token se mantiene en memoria y la sesión termina al recargar.

## Ayuda y PWA

El centro de ayuda se generó con HelpNDoc y se integró en React en la ruta `/ayuda`. Contiene cinco temas, un índice, palabras clave y un buscador.

El manifest identifica la aplicación y sus iconos para la instalación. El Service Worker precarga la interfaz, las imágenes y la ayuda. Tras una primera visita con conexión y una vez instalado el Service Worker, se puede navegar por la interfaz y consultar la ayuda sin conexión. El catálogo, la autenticación y el perfil necesitan conexión con el backend.

## Pruebas y resultados

Se usaron `npm test` para comprobar la autenticación, el perfil y los filtros, y `npm run test:pwa` para verificar en Chrome la navegación sin conexión, la ayuda y las imágenes. También se comprobó el código con `npm run lint` y la compilación con `npm run build`.

Resultados de Lighthouse móvil sobre el build local de producción, en una escala de 0 a 100.

| Pantalla | Rendimiento | Accesibilidad | Buenas prácticas |
| --- | ---: | ---: | ---: |
| Inicio | 100 | 100 | 100 |
| Recursos | 100 | 100 | 100 |
| Ayuda | 98 | 100 | 100 |

## Organización y reflexión

El flujo de trabajo se organiza con ramas para cada tarea, commits para registrar los cambios y Pull Requests para revisarlos antes de integrarlos. GitHub Projects sirve para seguir las tareas de DAD.

Uno de los retos fue mantener la ayuda y las imágenes disponibles sin conexión sin almacenar datos privados en la caché. Las pruebas en Chrome permitieron comprobar tanto la navegación offline como los errores de API. Como mejoras futuras quedan completar la vista de detalle de cada recurso y revisar qué limita el rendimiento móvil de la ayuda.

## Enlaces

- [Frontend](https://github.com/Erik2007-bot/isleta-ayuda-web)
- [Backend](https://github.com/Erik2007-bot/isleta-ayuda-backend)
- [GitHub Projects de DAD](https://github.com/users/Erik2007-bot/projects/1/views/1)
