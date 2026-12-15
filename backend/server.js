require('dotenv').config();
const app = require('./src/app.js');
const connectDB = require('./src/config/db.js');

const port = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

const server = app.listen(port, () => {
  console.log(`[Shawty Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${port}`);
});

// Handle unhandled promise rejections gracefully
process.on('unhandledRejection', (err) => {
  console.error(`[Unhandled Rejection]: ${err.message}`);
});

// Handle SIGINT for clean shutdown
process.on('SIGINT', () => {
  server.close(() => {
    console.log('[Shawty Server] Process terminated gracefully.');
    process.exit(0);
  });
});
