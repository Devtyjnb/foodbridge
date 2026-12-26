export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  console.error(error);

  const status = error.status || 500;
  const message = status < 500 ? error.message : 'Something went wrong';

  res.status(status).json({ message });
}