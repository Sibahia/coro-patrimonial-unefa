# Estudio e investigación

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Versión:** 2.0 · **Fecha:** 2026-12-12

## 1. Contexto patrimonial

El Centro Histórico de Coro, en el estado Falcón (Venezuela), fue declarado Patrimonio Mundial por la UNESCO en 1993. Su valor excepcional radica en la síntesis de técnicas constructivas españolas, mudéjares y neerlandesas, expresada en muros de tapia, techos de madera, patios interiores y fachadas continuas de colores cálidos.

El conjunto conserva iglesias, plazas, casas de gobierno y casonas republicanas. La Unesco destaca la autenticidad de su trama urbana y la continuidad de uso de muchos inmuebles.

## 2. Problema de investigación

La difusión del patrimonio depende de guías presenciales, folletos y publicaciones dispersas. Esto limita:

- El acceso a interpretación de calidad fuera del horario de atención.
- La comprensión del valor de cada inmueble.
- La participación ciudadana en su cuidado.
- La reutilización del conocimiento en productos digitales.

## 3. Pregunta

¿Cómo estructurar el conocimiento patrimonial de Coro para que pueda ser consultado, recorrido y ampliado mediante una plataforma web con un guía turístico autónomo?

## 4. Enfoque

1. **Modelar** el conocimiento en entidades verificables: lugar, casona, recorrido, reporte.
2. **Separar** el estado editorial (borrador/publicado) del estado operativo (activo/eliminado).
3. **Interpretar** cada ficha con historia, estilo, valor patrimonial y datos de visita.
4. **Guiar** con un motor que recupera contexto de MongoDB antes de responder.
5. **Cuidar** con un canal ciudadano con seguimiento institucional.

## 5. Estado del arte

| Solución típica | Limitación |
|---|---|
| Folletos y señalética | Estáticos, sin actualización ni búsqueda |
| Redes sociales | Información efímera y no estructurada |
| Guías presenciales | Costo y disponibilidad limitada |
| Chatbots genéricos | Alucinaciones y falta de fuentes locales |
| Apps de turismo | Datos genéricos, poca profundidad patrimonial |

La propuesta combina catálogo estructurado, mapa y guía con recuperación de contexto, evitando respuestas fuera del corpus.

## 6. Fuentes de referencia

- UNESCO, *Coro and its Port* (1993).
- Instituto del Patrimonio Cultural de Venezuela, inventarios de inmuebles.
- Ordenanzas municipales de protección del centro histórico.
- Bibliografía sobre arquitectura colonial y republicana venezolana.

> Las fichas del sistema son demostrativas y deben validarse con el IPC antes de su uso oficial.

## 7. Aporte

- Un modelo de datos reutilizable para otros centros históricos.
- Un guía que responde solo con información verificada del catálogo.
- Un flujo de reportes ciudadanos con trazabilidad.
- Una arquitectura reproducible con pruebas y despliegue documentado.

## 8. Limitaciones

- El corpus inicial es acotado y requiere curaduría institucional.
- El proveedor LLM es opcional y no sustituye la validación humana.
- La app móvil queda como línea futura de consulta y notificaciones.
