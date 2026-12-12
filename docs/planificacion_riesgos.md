# Planificación y riesgos

**Proyecto:** prj16 · Coro Patrimonial Inteligente
**Versión:** 2.0 · **Fecha:** 2026-12-12

## 1. Fases

| Fase | Entregable | Estado |
|---|---|---|
| 1. Análisis | Contexto, reglas y contratos | Completado |
| 2. Modelado | Ocho modelos con índices y borrado lógico | Completado |
| 3. Backend | API REST, auth, guía, sockets, pruebas | Completado |
| 4. Frontend | SPA, mapa, catálogo, reportes, admin | Completado |
| 5. Verificación | Tests, build, health check, evidencias | Completado |
| 6. Despliegue | PM2/Render y documentación | Preparado |
| 7. Entrega | ZIP `prj16-coro-patrimonial-ia/` | Completado |

## 2. Cronograma resumido

```text
Semana 1  Análisis y contexto
Semana 2  Modelos y CRUD
Semana 3  Auth, guía y reportes
Semana 4  Frontend público
Semana 5  Panel admin y estilos
Semana 6  Pruebas, despliegue y entrega
```

## 3. Matriz de riesgos

| ID | Riesgo | Prob. | Impacto | Mitigación |
|---|---|---|---|---|
| R-01 | Datos patrimoniales imprecisos | Media | Alto | Validación con IPC y fuentes citadas |
| R-02 | Guía inventa lugares | Media | Alto | Contexto restringido a MongoDB y fuentes citadas |
| R-03 | Pérdida de contenido por borrado físico | Baja | Alto | Borrado lógico y restauración |
| R-04 | Falla de MongoDB | Media | Alto | Respaldos y MongoDB en memoria para pruebas |
| R-05 | CORS mal configurado | Media | Medio | Lista blanca por entorno |
| R-06 | Token robado | Baja | Alto | Refresh rotativo y revocación masiva |
| R-07 | Uploads maliciosos | Baja | Alto | Validación de extensión, tamaño y nombres aleatorios |
| R-08 | Build del frontend no se actualiza | Media | Medio | `outputPath` a `backend/public` y verificación en empaquetado |
| R-09 | Paquete con `projects/` | Baja | Alto | Script de empaquetado valida la estructura |
| R-10 | Proveedor LLM caído | Media | Bajo | Motor local determinista |
| R-11 | Servicio gratuito suspende | Alta | Medio | Health check y plan de reactivación |
| R-12 | Pérdida de imágenes en Render free | Alta | Medio | Documentar disco persistente/S3 |

## 4. Supuestos

- El equipo dispone de MongoDB local o Atlas.
- Node 26 está disponible en el entorno de evaluación.
- El contenido inicial es demostrativo y será curado por especialistas.
- El evaluador usará las credenciales de demostración.

## 5. Control de calidad

- Revisión de contratos antes de implementar.
- Pruebas automatizadas por módulo.
- Build de producción obligatorio antes de empaquetar.
- Checklist de despliegue y de entrega.
- Registro de decisiones y errores en `memory/`.

## 6. Gestión de cambios

1. Toda decisión relevante se registra en `memory/architecture_decisions.md`.
2. Todo bug relevante se registra en `memory/error_solutions.md`.
3. Los cambios de contrato se reflejan en `context/api_contracts.md`.
4. Los cambios de alcance se reflejan en este documento.
