/**
 * Centralized error-handling middleware for Express 5.
 * All error responses are JSON in the shape { "error": "message" }.
 */

// Express only treats this as an error handler if it has all four arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Malformed JSON in the request body (from express.json())
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }

  // Mongoose ValidationError: return 400 with a clear message for each field
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }

  // Mongoose CastError (bad ObjectId): return 400
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path}: ${err.value}` });
  }

  // Everything else: 500 without leaking details
  console.error(err); // log full error server-side for debugging
  return res.status(500).json({ error: 'Internal server error' });
}