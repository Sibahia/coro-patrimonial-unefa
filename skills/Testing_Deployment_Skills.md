# Testing_Deployment_Skills.md

Guía de verificación, empaquetado y despliegue:
1. Verificación integral desde la raíz: `npm run verify` (`npm --prefix backend test && npm --prefix frontend run build`) + `npm --prefix frontend test`.
2. Empaquetado limpio para entrega: `npm run package` (`scripts/package.mjs`), verificando que el ZIP abra en `prj16-coro-patrimonial-ia/backend/`.
3. Despliegue: PM2 (`backend/ecosystem.config.cjs`, `./app.js`, puerto `18516`) y Render (`render.yaml`).
