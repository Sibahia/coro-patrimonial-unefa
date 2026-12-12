# Estructura del proyecto 1. FalconnSync / Coro Patrimonial Inteligente

## ROOT

### Estructura
```text
/
+-- AGENTS.md
+-- context/
�   +-- system_context.md
�   +-- business_rules.md
�   +-- api_contracts.md
+-- skills/
+-- memory/
�   +-- architecture_decisions.md
�   +-- error_solutions.md
+-- projects/
    +-- backend/
    +-- frontend/
    +-- mobile/
```

**Stack:** Node.js, Angular, MongoDB

**Librer�as:** Express, Mongoose, Angular, Bootstrap

Estructura maestra del proyecto.

## BACKEND

### Estructura
```text
/projects/backend
+-- api/
�   +-- auth/
�   +-- users/
�   +-- uploads/
�   +-- <modulo_dinamico>/
+-- assets/
+-- bin/
�   +-- server.js
+-- databases/
+-- helpers/
+-- logs/
+-- microservices/
+-- middlewares/
+-- public/
+-- scripts/
+-- seeders/
+-- uploads/
�   +-- images/
�   +-- documents/
�   +-- apks/
+-- .env.example
+-- ecosystem.config.cjs
+-- index.js
+-- package.json
```

**Stack:** Node.js, Express, MongoDB

**Librer�as:** Mongoose, JWT, Multer, CORS, Nodemailer

## FRONTEND

### Estructura
```text
/projects/frontend
+-- src/
�   +-- app/
�   �   +-- components/
�   �   +-- pages/
�   �   +-- services/
�   �   +-- models/
�   +-- assets/
+-- package.json
```

**Stack:** Angular, TypeScript

**Librer�as:** Bootstrap, RxJS

## MOBILE

### Estructura
```text
/projects/mobile
+-- src/
�   +-- screens/
�   +-- components/
�   +-- services/
�   +-- models/
+-- package.json
```

**Stack:** Por definir

**Librer�as:** Por definir

## AGENTS.md

# AGENTS.md

Normas de ejecuci�n y organizaci�n.

## context/system_context.md

# Contexto

Descripci�n del problema y alcance.

## context/business_rules.md

# Reglas de negocio

Roles y matriz RBAC.

## backend/README.md

# Backend

Documentaci�n del backend.

## frontend/README.md

# Frontend

Documentaci�n del frontend.
