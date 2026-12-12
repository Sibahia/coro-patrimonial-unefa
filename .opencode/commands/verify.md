---
description: Ejecuta la verificación completa del proyecto (tests backend, build frontend y health check)
---

Verifica el estado del proyecto Coro Patrimonial Inteligente:

1. Ejecuta las pruebas del backend:
   ```powershell
   cd backend
   fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" test
   ```
2. Ejecuta el build del frontend:
   ```powershell
   cd frontend
   fnm exec --using=26 -- node "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js" run build
   ```
3. Confirma que `backend/public/index.html` existe y que el ZIP de entrega contiene `backend/` en la raíz.
4. Resume los resultados en una tabla con estado (OK/FALLA) y la salida relevante.

No modifiques archivos durante este comando; solo verifica y reporta.
