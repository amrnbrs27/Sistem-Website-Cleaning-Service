import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './seed/seed.js';

async function startServer() {
  try {
    await connectDB();
    const seedRes = await seedDatabase();
    if (seedRes.seeded) {
      console.log('Initial seed completed.');
    }

    app.listen(env.port, () => {
      console.log(`Clarity Services API server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
