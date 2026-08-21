// Express doesn't catch rejected promises from async handlers on its own --
// without this, a thrown error in an `await pool.query(...)` call hangs the
// request instead of reaching errorHandler.
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
