require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;
const { initScheduler } = require('./utils/scheduler');

// Connect to MongoDB and then start listening
const startServer = async () => {
  try {
    await connectDB();
    
    // Initialize background auto-publisher for scheduled posts
    initScheduler();

    app.listen(PORT, () => {
      console.log(`[Inkspire Server] Running at http://localhost:${PORT}`);
      console.log(`[Inkspire Health] Check at http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('[Inkspire Server Error] Could not start server:', error.message);
    process.exit(1);
  }
};

startServer();
