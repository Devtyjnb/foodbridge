export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

export function errorHandler(error, req, res, next) {
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'An account with this email already exists' : 'This was already done';
    return res.status(409).json({ message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid request' });
  }

  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status < 500 ? error.message : 'Something went wrong' });
}