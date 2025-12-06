/**
 * List All Users Script
 * Shows all registered users in the database
 * Usage: node list-users.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');

async function listUsers() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman';
    await mongoose.connect(MONGODB_URI);

    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║          ALL REGISTERED USERS              ║');
    console.log('╚════════════════════════════════════════════╝\n');
    
    if (users.length === 0) {
      console.log('No users found in the database.\n');
    } else {
      console.log(`Total Users: ${users.length}\n`);
      
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name}`);
        console.log(`   Email:   ${user.email}`);
        console.log(`   Role:    ${user.role.toUpperCase()}`);
        console.log(`   ID:      ${user._id}`);
        console.log(`   Joined:  ${user.createdAt.toLocaleDateString()}`);
        console.log('');
      });
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

listUsers();
