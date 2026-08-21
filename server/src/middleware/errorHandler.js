const ApiError = require('../lib/ApiError');

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Postgres unique_violation -- e.g. duplicate unit_number on a property,
  // or a second 'active' lease on the same unit (idx_one_active_lease_per_unit).
  if (err.code === '23505') {
    return res.status(409).json({
      error: 'Conflict',
      message: err.detail || 'A record with that value already exists.',
    });
  }

  // Postgres foreign_key_violation -- e.g. property_id/tenant_id doesn't exist.
  if (err.code === '23503') {
    return res.status(400).json({
      error: 'Invalid reference',
      message: err.detail || 'One of the referenced records does not exist.',
    });
  }

  // Postgres check_violation -- e.g. end_date before start_date.
  if (err.code === '23514') {
    return res.status(400).json({
      error: 'Invalid value',
      message: err.detail || 'A value failed a database constraint.',
    });
  }

  const statusCode = err.statusCode || 500;

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal server error' : err.name || 'Error',
    message: statusCode === 500 ? 'Something went wrong' : err.message,
  });
}

module.exports = { notFound, errorHandler };
