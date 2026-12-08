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
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    mongoConnected = true;
    console.log(`Connected to MongoDB: ${uri}`);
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
