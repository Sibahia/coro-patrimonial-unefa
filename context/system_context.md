# system_context.md

## Visión general

**Coro Patrimonial Inteligente (FalconnSync)** es una plataforma web para interpretar, recorrer y cuidar el patrimonio del Centro Histórico de Coro, declarado Patrimonio Mundial por la UNESCO en 1993. Integra un mapa interactivo, fichas de lugares y casonas, recorridos temáticos, reportes ciudadanos y un guía turístico autónomo con inteligencia artificial.

## Problema que resuelve

La información patrimonial de Coro está dispersa en folletos, redes sociales y conocimientos locales no sistematizados. El visitante no sabe qué mirar ni por qué es valioso; el equipo gestor no tiene un canal ordenado para recibir alertas de deterioro; y el material histórico no se reutiliza para generar experiencias guiadas.

La plataforma concentra ese conocimiento en una base de datos MongoDB y lo expone en tres capas:

1. **Interpretación**: fichas con historia, estilo, valor patrimonial y ubicación.
2. **Recorrido**: rutas con paradas ordenadas, duración y mapa.
3. **Cuidado**: reportes ciudadanos con seguimiento institucional.

## Público objetivo

| Perfil | Necesidad |
|---|---|
| Turista nacional o extranjero | Saber qué visitar, cómo llegar y qué historia tiene |
| Docente / investigador | Consultar fichas patrimoniales y rutas temáticas |
| Ciudadano | Reportar daños, limpieza, alumbrado o inseguridad |
| Equipo gestor (admin/editor) | Publicar contenido y atender reportes |
| Institución patrimonial | Contar con métricas y trazabilidad |

## Alcance

- **Backend (`backend/`)**: API REST + Socket.IO, MongoDB, JWT con roles, guía IA, recomendaciones, uploads.
- **Frontend (`frontend/`)**: SPA pública y panel administrativo (Angular Standalone + Signals).
- **Mobile (`mobile/`)**: línea futura para una app Kotlin de consulta y notificaciones (no implementada en esta entrega).

## Fuera de alcance

- Venta de entradas o pasarela de pagos.
- Realidad aumentada.
- Gestión de inventario museístico.
- Reemplazo de los sistemas oficiales de la alcaldía.

## Convención de lenguaje

Entidades, campos, rutas y eventos en **inglés**. Documentación narrativa y UI en **español**.
