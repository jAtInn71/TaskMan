/**
 * Delete User Script
 * Removes a user from the database
 * Usage: node delete-user.js <email>
 * Example: node delete-user.js user@example.com
 */

const mongoose = require('mongoose');
const readline = require('readline');
require('dotenv').config();

const User = require('./src/models/User');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function deleteUser() {
  try {
    const [,, email] = process.argv;

    if (!email) {
      console.log('\n❌ Usage: node delete-user.js <email>');
      console.log('\nExample: node delete-user.js user@example.com\n');
      process.exit(1);
    }

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman';
    await mongoose.connect(MONGODB_URI);

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      console.log('\n❌ User not found with email:', email);
      console.log('Tip: Run "node list-users.js" to see all users\n');
      await mongoose.connection.close();
      process.exit(1);
    }

    console.log('\n⚠️  You are about to delete:');
    console.log('─────────────────────────');
    console.log(`Name:  ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role:  ${user.role}`);
    console.log('─────────────────────────\n');

    const confirm = await question('Are you sure you want to delete this user? (yes/no): ');

    if (confirm.toLowerCase() === 'yes' || confirm.toLowerCase() === 'y') {
      await User.deleteOne({ _id: user._id });
      console.log('\n✅ User deleted successfully!\n');
    } else {
      console.log('\n❌ Deletion cancelled.\n');
    }

    rl.close();
    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    rl.close();
    process.exit(1);
  }
}

deleteUser();
