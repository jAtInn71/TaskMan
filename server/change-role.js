/**
 * Change User Role Script
 * Updates the role of an existing user
 * Usage: node change-role.js <email> <role>
 * Example: node change-role.js user@example.com admin
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');

async function changeRole() {
  try {
    const [,, email, newRole] = process.argv;

    if (!email || !newRole) {
      console.log('\n❌ Usage: node change-role.js <email> <role>');
      console.log('\nRoles: developer, manager, admin');
      console.log('\nExample: node change-role.js user@example.com admin\n');
      process.exit(1);
    }

    if (!['developer', 'manager', 'admin'].includes(newRole)) {
      console.error('\n❌ Invalid role! Use: developer, manager, or admin\n');
      process.exit(1);
    }

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman';
    await mongoose.connect(MONGODB_URI);

    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: newRole },
      { new: true }
    );

    if (user) {
      console.log('\n✅ Role updated successfully!');
      console.log('─────────────────────────');
      console.log(`Name:  ${user.name}`);
      console.log(`Email: ${user.email}`);
      console.log(`Role:  ${user.role.toUpperCase()}`);
      console.log('─────────────────────────\n');
    } else {
      console.log('\n❌ User not found with email:', email);
      console.log('Tip: Run "node list-users.js" to see all users\n');
    }

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

changeRole();
