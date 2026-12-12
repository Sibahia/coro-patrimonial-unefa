# Requerimientos y casos de uso

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Versión:** 2.0 · **Fecha:** 2026-12-12

## 1. Actores

| Actor | Descripción |
|---|---|
| Visitante | Persona no autenticada que consulta el catálogo, el mapa y el guía |
| Ciudadano | Visitante que envía reportes de incidencias |
| Editor | Usuario autenticado que gestiona contenido y reportes |
| Administrador | Usuario con control total, incluidos usuarios y restauración |
| Sistema de IA | Motor del guía que responde con base en MongoDB |
| Proveedor LLM | Servicio externo opcional para redactar respuestas |

## 2. Requerimientos funcionales

| ID | Requerimiento | Prioridad |
|---|---|---|
| RF-01 | Consultar lugares de interés publicados con filtros por categoría y búsqueda | Alta |
| RF-02 | Consultar el detalle de un lugar por slug o identificador | Alta |
| RF-03 | Consultar casonas patrimoniales con valor, estilo e historia | Alta |
| RF-04 | Consultar recorridos con paradas ordenadas, duración y dificultad | Alta |
| RF-05 | Visualizar lugares, casonas y reportes en un mapa interactivo con capas | Alta |
| RF-06 | Enviar reportes ciudadanos con categoría, descripción y ubicación | Alta |
| RF-07 | Consultar el estado y las notas de resolución de un reporte | Media |
| RF-08 | Conversar con el guía turístico y recibir fuentes citadas | Alta |
| RF-09 | Recibir recomendaciones según intereses y tiempo disponible | Media |
| RF-10 | Autenticarse con correo y contraseña y mantener la sesión | Alta |
| RF-11 | Gestionar lugares, casonas y recorridos desde el panel admin | Alta |
| RF-12 | Publicar, archivar y restaurar contenido con borrado lógico | Alta |
| RF-13 | Gestionar el estado de los reportes y sus notas | Alta |
| RF-14 | Crear usuarios y cambiar roles (solo admin) | Media |
| RF-15 | Recibir eventos en tiempo real al publicar contenido o crear reportes | Baja |

## 3. Requerimientos no funcionales

| ID | Requerimiento |
|---|---|
| RNF-01 | Node.js 26+, Angular 22, MongoDB 7+ |
| RNF-02 | API con envelope uniforme y errores legibles |
| RNF-03 | Validación de entrada con Zod |
| RNF-04 | Contraseñas con bcrypt y tokens JWT rotativos |
| RNF-05 | Diseño responsive y accesible (foco, etiquetas, contraste) |
| RNF-06 | Pruebas automatizadas del backend y build verificado del frontend |
| RNF-07 | Guía operativo sin proveedor externo obligatorio |
| RNF-08 | Despliegue reproducible con PM2 o Render |

## 4. Casos de uso principales

### CU-01 · Explorar el mapa
- **Actor:** Visitante.
- **Flujo:** abre `/mapa` → el sistema carga lugares, casonas y reportes → alterna capas → selecciona un marcador → ve la ficha lateral → abre el detalle.
- **Excepción:** sin datos, muestra estado vacío con enlace al catálogo.

### CU-02 · Consultar una casona
- **Actor:** Visitante.
- **Flujo:** abre `/casonas` → filtra por valor patrimonial → selecciona una casona → revisa historia, propietarios, ubicación y rutas relacionadas.
- **Excepción:** slug inexistente → página 404 con retorno al catálogo.

### CU-03 · Recorrer un itinerario
- **Actor:** Visitante.
- **Flujo:** abre `/recorridos` → selecciona una ruta → revisa duración, distancia, dificultad y paradas → abre el mapa del recorrido.

### CU-04 · Reportar una incidencia
- **Actor:** Ciudadano.
- **Flujo:** abre `/reportes` → completa título, categoría, descripción y ubicación → envía → recibe confirmación → el reporte aparece con estado `pending`.
- **Excepción:** validación incompleta → mensaje legible y foco en el campo.

### CU-05 · Conversar con el guía
- **Actor:** Visitante.
- **Flujo:** abre `/guia` → escribe o selecciona una sugerencia → el sistema busca en MongoDB → responde con texto y fuentes → la sesión se conserva.
- **Excepción:** proveedor externo caído → respuesta local.

### CU-06 · Publicar contenido
- **Actor:** Editor.
- **Flujo:** inicia sesión → `/admin` → pestaña Contenido → crea o edita una ficha → guarda como borrador → publica.
- **Regla:** un recorrido publicado exige al menos dos paradas.

### CU-07 · Atender un reporte
- **Actor:** Editor/Administrador.
- **Flujo:** `/admin` → Reportes → filtra por estado → abre “Gestionar” → cambia estado y agrega notas → guarda.
- **Efecto:** se emite `report:updated` y se registra `resolvedAt` al resolver.

### CU-08 · Administrar usuarios
- **Actor:** Administrador.
- **Flujo:** `/admin/usuarios` → crea cuenta o cambia rol → activa/desactiva.
- **Restricción:** no puede desactivar su propia cuenta.

## 5. Matriz de trazabilidad

| Requerimiento | Backend | Frontend |
|---|---|---|
| RF-01/02 | `/api/points-of-interest` | `poi-list`, `poi-detail` |
| RF-03 | `/api/heritage-houses` | `house-list`, `house-detail` |
| RF-04 | `/api/tour-routes` | `route-list`, `route-detail` |
| RF-05 | endpoints públicos | `map-page`, `map-view` |
| RF-06/07 | `/api/reports` | `reports-page`, `admin-reports` |
| RF-08 | `/api/guide` | `guide-chat` |
| RF-09 | `/api/recommendations` | `home`, `catalog.service` |
| RF-10 | `/api/auth` | `login`, `auth.service` |
| RF-11/12 | CRUD + restore | `admin-content` |
| RF-13 | `PUT /api/reports/:id` | `admin-reports` |
| RF-14 | `/api/users` | `admin-users` |
| RF-15 | Socket.IO | servicios de sesión |
