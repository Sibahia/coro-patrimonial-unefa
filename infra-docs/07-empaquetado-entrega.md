# 07 · Empaquetado de entrega

## 1. Regla principal

El paquete se llama **`prj16-coro-patrimonial-ia/`** y contiene `backend/` en la **raíz**. No se admite `projects/backend` ni una carpeta intermedia adicional.

```text
prj16-coro-patrimonial-ia/
├── backend/
├── frontend/
├── mobile/
├── context/
├── infra-docs/
├── memory/
├── docs/
├── README.md
├── AGENTS.md
├── MEMORY.md
├── opencode.json
├── .opencode/
├── render.yaml
└── package.json
```

## 2. Generar el paquete

```powershell
# 1. Build del frontend hacia backend/public
cd frontend
npm run build
cd ..

# 2. Empaquetar
npm run package
```

Salida:

```text
dist-entrega/
├── prj16-coro-patrimonial-ia/     # carpeta lista para revisar
└── prj16-coro-patrimonial-ia.zip  # entrega
```

## 3. Exclusiones

- `node_modules/`
- `.env` (solo se incluye `.env.example`)
- `.git/`
- `dist/`, `dist-entrega/`, `coverage/`
- `logs/`
- `backend/uploads/` con contenido dinámico (se conservan placeholders y `version.json`)
- `backend/backup.doc`

## 4. Verificación del ZIP

```powershell
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead("dist-entrega/prj16-coro-patrimonial-ia.zip")
$zip.Entries | Select-Object -First 20 FullName
$zip.Dispose()
```

Comprobar:

- [ ] El primer nivel es `prj16-coro-patrimonial-ia/`.
- [ ] Existe `prj16-coro-patrimonial-ia/backend/package.json`.
- [ ] Existe `prj16-coro-patrimonial-ia/backend/public/index.html`.
- [ ] No existe `projects/backend`.
- [ ] No hay `.env` real.
- [ ] No hay `node_modules`.

## 5. Checklist de entrega

- [ ] Backend probado (`npm test`).
- [ ] Frontend compilado (`npm run build`).
- [ ] Health check verificado.
- [ ] Documentación actualizada (`README`, `AGENTS`, `MEMORY`, `context`, `infra-docs`).
- [ ] ZIP inspeccionado.
- [ ] Credenciales de demostración documentadas.
