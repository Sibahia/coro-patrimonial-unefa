# system_context.md — FalconnSync / Coro Patrimonial Inteligente (`prj16-coro-patrimonial-ia`)

## 1. Descripción General

**FalconnSync / Coro Patrimonial Inteligente (Coro 360)** es una plataforma tecnológica integral (API REST + Tiempo Real + SPA Web + App Móvil Android + Conector MCP) orientada a la preservación digital, guía turística georreferenciada, promoción cultural y reporte ciudadano de incidencias en el **Centro Histórico de Santa Ana de Coro y su Puerto de La Vela** (Patrimonio Mundial UNESCO desde 1993, Estado Falcón, Venezuela).

## 2. Problemática Central que Resuelve

1. **Dispersión e inaccesibilidad informativa:** Los datos históricos y arquitectónicos de las casonas coloniales en tapia, adobe y bahareque están fragmentados en archivos físicos.
2. **Falta de canal de alertas de deterioro:** No existe un mecanismo ciudadano inmediato con GPS y foto para reportar grietas, filtraciones o vandalismo a los gestores culturales (IPC / Alcaldía).
3. **Desconexión turística y comercial:** Posadas, restaurantes tradicionales, artesanos y recorridos guiados carecen de una vitrina georreferenciada unificada en mapas abiertos.

## 3. Público Objetivo

| Perfil | Rol en sistema | Necesidad principal |
|---|---|---|
| Turistas y visitantes | `citizen` / público | Consultar mapa interactivo, casonas, audioguías, recorridos y comercios |
| Ciudadanos locales | `citizen` / público | Reportar incidencias estructurales con foto y coordenadas GPS |
| Guías turísticos | `guide` | Gestionar recorridos, agenda de visitas guiadas e inspecciones |
| Editores y gestores IPC | `editor` | Catalogar monumentos, POIs, rutas y dar seguimiento a incidencias |
| Administradores | `admin` | Administrar usuarios, roles, publicación y configuración global |

## 4. Identidad Visual y Mapas

- **Tipografía:** Inter / Roboto.
- **Paleta oficial:** Adobe / Tapia (`#7C2D12` / `#A0522D`), Teja Coriana (`#EA580C`), Azul Colonial (`#1E3A8A`), Terracota Alerta (`#D97706`), Fondo Claro (`#F8FAFC`).
- **Mapas:** Leaflet.js + OpenStreetMap (libre, sin cuotas de API Key), centrado en `(11.4045, -69.6736)`.
