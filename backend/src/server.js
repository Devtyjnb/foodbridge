import app from './app.js';
import { connectDatabase } from './config/db.js';

const port = process.env.PORT || 5050;

try {
  await connectDatabase();

  app.listen(port, (error) => {
    if (error) throw error;
    console.log(`API running on http://localhost:${port}`);
  });
} catch (error) {
  console.error('Could not start the server:', error.message);
  process.exit(1);
}