function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  const status =
    err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode) || 500;
  res.status(status).json({
    message: err.message || "Server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

module.exports = { notFound, errorHandler };
