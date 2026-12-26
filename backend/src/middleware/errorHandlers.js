export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  // MongoDB's code for a repeated unique value
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  console.error(error);

  const status = error.status || 500;
  const message = status < 500 ? error.message : 'Something went wrong';

  res.status(status).json({ message });
}