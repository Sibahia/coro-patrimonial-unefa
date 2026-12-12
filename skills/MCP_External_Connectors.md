# MCP_External_Connectors.md

Guía para integración con proveedor IA y conectores externos:
1. El módulo `api/guide` funciona en modo híbrido: usa MongoDB local como base de conocimiento verificada y opcionalmente `GUIDE_LLM_API_KEY` (`GUIDE_LLM_BASE_URL`, `GUIDE_MODEL`) solo desde el backend.
2. Nunca inventa lugares: siempre cita fuentes reales (`sources` con `entity`, `id`, `title`, `url`).
3. Las API keys jamás se exponen en `frontend/`.
