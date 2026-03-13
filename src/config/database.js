const mongoose = require('mongoose');
const env = require('./env');

async function connectMongo() {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });
}

module.exports = {
  connectMongo,
};
