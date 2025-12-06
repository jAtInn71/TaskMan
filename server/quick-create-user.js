/**
 * Quick User Creation Script (Non-interactive version)
 * Usage: node quick-create-user.js <name> <email> <password> <role>
 * Example: node quick-create-user.js "John Doe" john@example.com mypassword123 admin
 */

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');

async function createUser() {
  try {
    // Get arguments
    const [,, name, email, password, role = 'developer'] = process.argv;

    if (!name || !email || !password) {
      console.log('\n❌ Usage: node quick-create-user.js <name> <email> <password> <role>');
      console.log('\nExample: node quick-create-user.js "John Doe" john@example.com mypass123 admin');
      console.log('\nRoles: developer, manager, admin (default: developer)\n');
      process.exit(1);
    }

    // Validate
    if (password.length < 6) {
      console.error('\n❌ Password must be at least 6 characters!');
      process.exit(1);
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      console.error('\n❌ Invalid email format!');
      process.exit(1);
    }

    if (!['developer', 'manager', 'admin'].includes(role)) {
      console.error('\n❌ Invalid role! Use: developer, manager, or admin');
      process.exit(1);
    }

    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman';
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.error('\n❌ User with this email already exists!');
      await mongoose.connection.close();
      process.exit(1);
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: password,
      role,
    });

    console.log('\n✅ User created successfully!');
    console.log('─────────────────────────');
    console.log(`Name:  ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role:  ${user.role}`);
    console.log('─────────────────────────\n');

    await mongoose.connection.close();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

createUser();
