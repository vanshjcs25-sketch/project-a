const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error(`   ${error.message}`);

    // Helpful diagnostics
    if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.error('   → DNS resolution failed. Check your internet connection or cluster hostname.');
    } else if (error.message.includes('Authentication failed') || error.message.includes('bad auth')) {
      console.error('   → Authentication failed. Check your username and password in MONGODB_URI.');
    } else if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.error('   → Your IP is not whitelisted. Go to MongoDB Atlas → Network Access → Add 0.0.0.0/0');
    } else if (error.message.includes('ETIMEDOUT') || error.message.includes('timed out')) {
      console.error('   → Connection timed out. Your IP may not be whitelisted in Atlas Network Access.');
    }

    process.exit(1);
  }
};

module.exports = connectDB;
