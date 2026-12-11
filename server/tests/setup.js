const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Tests hamesha apna secret use karein, .env ka nahi
process.env.JWT_SECRET = 'a'.repeat(32);

let mongo;

beforeAll(async () => {
  // Purana, stable MongoDB version, jo mongoose ke saath sahi chalta hai
  mongo = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
  process.env.MONGODB_URI = mongo.getUri();
  await mongoose.connect(mongo.getUri());
}, 300000); 

afterEach(async () => {
  const isTestDatabase = mongo && mongoose.connection.port === mongo.instanceInfo.port;
  if (!isTestDatabase) return;

  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
}, 30000);