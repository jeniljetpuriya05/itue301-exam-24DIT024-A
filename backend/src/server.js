import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';
import './listeners/notificationListener.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`SwiftParcel API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
