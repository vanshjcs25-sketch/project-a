require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  // Auto-seed if database is empty (useful for first deploy on Render free tier)
  try {
    const Rule = require('./models/Rule');
    const count = await Rule.countDocuments();
    if (count === 0) {
      console.log('No rules found — auto-seeding database...');
      const { seedDatabase } = require('./scripts/seedRules');
      await seedDatabase();
    } else {
      console.log(`Database has ${count} rules — skipping seed`);
    }
  } catch (e) {
    console.warn('Auto-seed check failed:', e.message);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
  });
});
