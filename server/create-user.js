/**
 * User Creation Script
 * Run this script to create new users directly in the database
 * Usage: node create-user.js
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

async function createUser() {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman';
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connected to MongoDB\n');

    // Get user details
    console.log('=== Create New User ===\n');
    
    const name = await question('Enter full name: ');
    const email = await question('Enter email: ');
    const password = await question('Enter password (min 6 characters): ');
    
    console.log('\nSelect role:');
    console.log('1. Developer (can view and work on tasks)');
    console.log('2. Manager (can create projects and manage team)');
    console.log('3. Admin (full access to all features)\n');
    
    const roleChoice = await question('Enter choice (1-3): ');
    
    const roleMap = {
      '1': 'developer',
      '2': 'manager',
      '3': 'admin',
    };
    
    const role = roleMap[roleChoice] || 'developer';

    // Validate input
    if (!name || !email || !password) {
      console.error('\n❌ All fields are required!');
      process.exit(1);
    }

    if (password.length < 6) {
      console.error('\n❌ Password must be at least 6 characters!');
      process.exit(1);
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      console.error('\n❌ Invalid email format!');
      process.exit(1);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.error('\n❌ User with this email already exists!');
      process.exit(1);
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: password, // Will be hashed by pre-save hook
      role,
    });

    console.log('\n✅ User created successfully!');
    console.log('\nUser Details:');
    console.log('─────────────────────────');
    console.log(`Name:  ${user.name}`);
    console.log(`Email: ${user.email}`);
    console.log(`Role:  ${user.role}`);
    console.log('─────────────────────────');
    console.log(`\n✓ You can now login with:`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Password: [your entered password]\n`);

  } catch (error) {
    console.error('\n❌ Error creating user:', error.message);
  } finally {
    rl.close();
    await mongoose.connection.close();
    process.exit(0);
  }
}

createUser();
