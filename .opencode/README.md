# .opencode

Configuración local de OpenCode para el proyecto **prj16 · Coro Patrimonial Inteligente**.

## Contenido

```text
.opencode/
├── README.md
├── agents/
│   └── reviewer.md     # subagente de revisión técnica
└── commands/
    └── verify.md       # comando /verify
```

- Los **agentes** se cargan con `mode: subagent` y se invocan desde el agente principal.
- Los **comandos** se ejecutan con `/verify` en la TUI o CLI.
- Las instrucciones globales viven en `AGENTS.md`; este directorio solo agrega automatizaciones locales.

## Uso

```bash
opencode
/verify
```

El comando `/verify` ejecuta pruebas backend, build frontend y verifica el health check.
