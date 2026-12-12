# Instrucciones Operativas de OpenCode — `prj16-coro-patrimonial-ia`

1. Antes de implementar cambios en **Modo BUILD**, ejecuta análisis en **Modo PLAN** leyendo `MEMORY.md`, `context/*` y la skill correspondiente en `skills/`.
2. Todo código nuevo en `backend/` debe usar ES Modules (`import`/`export`), `status: Boolean` para borrado lógico, `timestamps: true`, `.index()` explícitos y esquemas **Zod**.
3. Nunca cambies el puerto oficial (`18516`) ni el nombre de la base (`db_prj16_coro_patrimonial`).
4. Después de editar código del backend, ejecuta `cd backend && npm test` y documenta cualquier ajuste relevante en `memory/backend.md` o `memory/error_solutions.md`.
