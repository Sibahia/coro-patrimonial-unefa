import { HttpErrorResponse } from '@angular/common/http';

interface ErrorEnvelope {
  error?: { message?: string; details?: Array<{ field?: string; message?: string }> };
}

/**
 * Convierte cualquier fallo HTTP en un mensaje legible para el usuario final.
 */
export function readableError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
    }

    const body = error.error as ErrorEnvelope | null;
    const detail = body?.error?.details?.find((item) => item.message)?.message;
    if (detail) return detail;
    if (body?.error?.message) return body.error.message;

    if (error.status === 401) return 'Tu sesión expiró. Vuelve a iniciar sesión.';
    if (error.status === 403) return 'No tienes permisos para realizar esta acción.';
    if (error.status === 404) return 'No encontramos la información solicitada.';
    if (error.status === 429) return 'Hiciste demasiadas solicitudes. Espera un momento.';
    if (error.status >= 500) return 'El servidor tuvo un problema. Inténtalo más tarde.';
    return 'No pudimos completar la operación.';
  }

  if (error instanceof Error && error.message) return error.message;
  return 'Ocurrió un error inesperado.';
}
