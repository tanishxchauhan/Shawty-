const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shawty';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    console.log(`[MongoDB] Connected successfully to database "${conn.connection.name}" at ${conn.connection.host}:${conn.connection.port}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection failed for ${uri}: ${error.message}`);

    // If a remote/atlas URI failed, try local fallback automatically
    if (uri !== 'mongodb://127.0.0.1:27017/shawty' && !uri.includes('127.0.0.1') && !uri.includes('localhost')) {
      try {
        console.log('[MongoDB] Attempting fallback to local MongoDB instance (127.0.0.1:27017)...');
        const fallbackConn = await mongoose.connect('mongodb://127.0.0.1:27017/shawty', {
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`[MongoDB] Connected successfully to fallback local database "${fallbackConn.connection.name}"`);
        return fallbackConn;
      } catch (fallbackError) {
        console.warn(`[MongoDB] Local fallback also unavailable: ${fallbackError.message}`);
      }
    }

    console.warn('[MongoDB] Operating in high-performance in-memory fallback mode. Persistent data will be disabled until MongoDB is reachable.');
    return null;
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Disconnected from server.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[MongoDB] Connection error: ${err.message}`);
});

module.exports = connectDB;
