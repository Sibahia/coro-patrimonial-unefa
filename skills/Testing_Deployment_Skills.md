# Testing_Deployment_Skills.md

Guía táctica de pruebas y despliegue:
1. Ejecutar pruebas nativas con `node --test` (`npm test`) y cobertura (`npm run test:coverage`) usando `mongodb-memory-server`.
2. Validar que todos los 8 modelos tengan `status: Boolean`, `timestamps: true` e índices.
3. Usar `backend/scripts/deploy.sh` para respaldo preventivo (`mongodump` + código fuente) y recarga con PM2 (`backend/ecosystem.config.cjs`) en puerto `18516`.
