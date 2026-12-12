const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || DANGEROUS_KEYS.has(key)) continue;
      clean[key] = sanitizeValue(val);
    }
    return clean;
  }
  return value;
}

/**
 * Sanitiza entradas para prevenir inyecciones NoSQL ($where, $ne, $gt, prototipos).
 */
export function sanitizeNoSql(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (key.startsWith('$') || DANGEROUS_KEYS.has(key)) {
        delete req.query[key];
      } else if (typeof req.query[key] === 'object') {
        req.query[key] = sanitizeValue(req.query[key]);
      }
    }
  }
  next();
}
