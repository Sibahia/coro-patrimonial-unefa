/**
 * Plugin de resguardo para OpenCode — prj16-coro-patrimonial-ia.
 * Bloquea escritura sobre archivos .env reales y recuerda puerto/base asignados.
 */
export const PROJECT_CONFIG = {
  id: 'prj16-coro-patrimonial-ia',
  port: 18516,
  database: 'db_prj16_coro_patrimonial',
  protectedFiles: ['.env', '.env.local', '.env.production']
} as const;

export function assertSafePath(targetPath: string): void {
  const normalized = targetPath.replace(/\\/g, '/');
  if (PROJECT_CONFIG.protectedFiles.some((name) => normalized.endsWith(`/${name}`) || normalized === name)) {
    throw new Error(`Operación bloqueada por project-guard: no editar ${targetPath}`);
  }
}
