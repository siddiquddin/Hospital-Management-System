import dotenv from 'dotenv';
import app from './app.js';
import { connectDb } from './config/db.js';
import { seedDemoUsers } from './seed.js';

dotenv.config({ override: true });

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDb(process.env.MONGODB_URI);
    await seedDemoUsers();

    app.listen(PORT, () => {
      console.log(`Backend running on http://127.0.0.1:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start backend:', err.message);
    console.error('Check MONGODB_URI username/password and Network Access in MongoDB Atlas.');
    process.exit(1);
  }
}

start();
