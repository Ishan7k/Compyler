const mongoose = require('mongoose');

let mongoConnected = false;

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('MONGODB_URI not set; using local JSON store (backend/data/store.json).');
    mongoConnected = false;
    return false;
  }

  try {
    const isAtlasSrv = uri.startsWith('mongodb+srv://');
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: isAtlasSrv ? 10000 : 3000,
    });
    mongoConnected = true;
    const safeUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
    console.log(`Connected to MongoDB: ${safeUri}`);
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn(`MongoDB unavailable (${err.message}); falling back to local JSON store.`);
    return false;
  }
}

function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDatabase,
  isMongoConnected,
};
