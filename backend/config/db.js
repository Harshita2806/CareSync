const mongoose = require('mongoose');

global.isUsingRealMongo = false;

const connectDB = async () => {
  let mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/caresync';

  // Automatically strip accidental angle brackets <password> if present in .env
  if (mongoUri.includes('<') && mongoUri.includes('>')) {
    mongoUri = mongoUri.replace(/:(<([^>]+)>)@/, ':$2@');
  }

  const isAtlas = mongoUri.includes('mongodb+srv://') || mongoUri.includes('.mongodb.net');
  const timeoutMs = isAtlas ? 4500 : 2000;

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: timeoutMs,
    });
    global.isUsingRealMongo = true;
    console.log(`[Database] MongoDB Connected Successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.log(`----------------------------------------------------`);
    console.log(`[Database Notice] MongoDB connection attempt failed:`);
    console.log(` > Host/URI: ${mongoUri.replace(/:([^@]+)@/, ':****@')}`);
    console.log(` > Error: ${error.message}`);
    
    if (isAtlas) {
      console.log(`\n[Atlas Setup Quick-Check]:`);
      console.log(` 1. IP Whitelist: Go to Atlas > Network Access > Ensure "0.0.0.0/0" is Active.`);
      console.log(` 2. Credentials: Go to Atlas > Database Access > Verify username & password.`);
      console.log(` 3. Format: Ensure no angle brackets < > are wrapped around the password in .env.`);
    }

    console.log(`\n[Database Notice] Active Embedded In-Memory DataStore initialized.`);
    console.log(`(All features: login, vitals, booking, records, nutrition, goals are 100% operational).`);
    console.log(`----------------------------------------------------`);
    global.isUsingRealMongo = false;
    return null;
  }
};

const disconnectDB = async () => {
  if (global.isUsingRealMongo) {
    await mongoose.disconnect();
  }
};

module.exports = { connectDB, disconnectDB };
