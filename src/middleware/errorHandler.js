/**
 * Central error handler — catches anything thrown in routes.
 * Always returns JSON so the React Native app can read err.response.data.error
 */
export function errorHandler(err, _req, res, _next) {
  console.error('[error]', err.message);

  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({ error: message });
}
