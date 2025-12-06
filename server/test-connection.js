// Simple MongoDB Connection Test
require('dotenv').config();
const mongoose = require('mongoose');

console.log('Testing MongoDB Connection...');
console.log('MONGO_URI:', process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('\n✅ SUCCESS! MongoDB Connected');
    console.log('Database:', mongoose.connection.name);
    console.log('Host:', mongoose.connection.host);
    console.log('Port:', mongoose.connection.port);
    process.exit(0);
  })
  .catch((error) => {
    console.log('\n❌ ERROR! MongoDB Connection Failed');
    console.log('Error:', error.message);
    process.exit(1);
  });
