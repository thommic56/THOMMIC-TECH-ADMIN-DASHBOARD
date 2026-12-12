'use strict';

/**
 * Origin validation shared by public endpoints and cookie-authenticated admin APIs.
 * Public endpoints may accept non-browser requests without Origin; admin writes must not.
 */
function isHttpsRequest(request) {
  if (!request) return false;
  if (request.socket && request.socket.encrypted) return true;
  return process.env.TRUST_PROXY === '1' &&
    String((request.headers && request.headers['x-forwarded-proto']) || '').split(',')[0].trim() === 'https';
}

function isAllowedOrigin(request, allowedOrigins = []) {
  const origin = request && request.headers && request.headers.origin;
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (allowedOrigins.length > 0) return false;
  try {
    const parsed = new URL(origin);
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    if (isHttpsRequest(request) && parsed.protocol !== 'https:') return false;
    return parsed.host === (request.headers && request.headers.host);
  } catch {
    return false;
  }
}

function isAllowedAdminOrigin(request, allowedOrigins = []) {
  const origin = request && request.headers && request.headers.origin;
  return typeof origin === 'string' && origin.length > 0 && isAllowedOrigin(request, allowedOrigins);
}

module.exports = { isAllowedOrigin, isAllowedAdminOrigin };
