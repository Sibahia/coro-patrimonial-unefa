import { fail } from '../helpers/response.js';

function detailsFrom(error) {
  return error.issues.map((issue) => ({
    field: issue.path?.join('.') || 'body',
    message: issue.message
  }));
}

/**
 * Valida body, params o query con un esquema Zod.
 * En query no se reasigna `req.query` (Express 5 lo expone como getter).
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      return fail(
        res,
        400,
        'VALIDATION_ERROR',
        'Revisa los datos enviados',
        detailsFrom(result.error)
      );
    }
    if (source !== 'query') req[source] = result.data;
    return next();
  };
}

export const validateBody = (schema) => validate(schema, 'body');
export const validateParams = (schema) => validate(schema, 'params');
export const validateQuery = (schema) => validate(schema, 'query');
