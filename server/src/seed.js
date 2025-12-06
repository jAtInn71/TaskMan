require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Comment = require('./models/Comment');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany();
    await Project.deleteMany();
    await Task.deleteMany();
    await Comment.deleteMany();
    console.log('Cleared existing data');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@taskman.io',
      passwordHash: 'Admin123!',
      role: 'admin',
      avatarUrl: 'https://ui-avatars.com/api/?name=Admin+User&background=random',
    });

    const manager = await User.create({
      name: 'Manager User',
      email: 'manager@taskman.io',
      passwordHash: 'Manager123!',
      role: 'manager',
      avatarUrl: 'https://ui-avatars.com/api/?name=Manager+User&background=random',
    });

    const developer1 = await User.create({
      name: 'Alice Developer',
      email: 'developer@taskman.io',
      passwordHash: 'Developer123!',
      role: 'developer',
      avatarUrl: 'https://ui-avatars.com/api/?name=Alice+Developer&background=random',
    });

    const developer2 = await User.create({
      name: 'Bob Smith',
      email: 'bob@taskman.io',
      passwordHash: 'Developer123!',
      role: 'developer',
      avatarUrl: 'https://ui-avatars.com/api/?name=Bob+Smith&background=random',
    });

    const developer3 = await User.create({
      name: 'Carol Johnson',
      email: 'carol@taskman.io',
      passwordHash: 'Developer123!',
      role: 'developer',
      avatarUrl: 'https://ui-avatars.com/api/?name=Carol+Johnson&background=random',
    });

    console.log('Users created');

    // Create projects
    const project1 = await Project.create({
      name: 'E-Commerce Platform',
      key: 'ECOM',
      description: 'Building a modern e-commerce platform with React and Node.js',
      members: [
        { userId: admin._id, role: 'admin' },
        { userId: manager._id, role: 'manager' },
        { userId: developer1._id, role: 'developer' },
        { userId: developer2._id, role: 'developer' },
      ],
      createdBy: admin._id,
    });

    const project2 = await Project.create({
      name: 'Mobile App Development',
      key: 'MOBILE',
      description: 'Cross-platform mobile app using React Native',
      members: [
        { userId: manager._id, role: 'admin' },
        { userId: developer2._id, role: 'developer' },
        { userId: developer3._id, role: 'developer' },
      ],
      createdBy: manager._id,
    });

    console.log('Projects created');

    // Create tasks for project 1
    const task1 = await Task.create({
      title: 'Setup React project with Vite',
      description: 'Initialize the frontend project using Vite and configure Tailwind CSS',
      project: project1._id,
      assignee: developer1._id,
      reporter: manager._id,
      status: 'done',
      priority: 'high',
      labels: ['frontend', 'setup'],
      order: 0,
    });

    const task2 = await Task.create({
      title: 'Implement authentication API',
      description: 'Create login, register, and JWT authentication endpoints',
      project: project1._id,
      assignee: developer2._id,
      reporter: manager._id,
      status: 'done',
      priority: 'critical',
      labels: ['backend', 'security'],
      order: 1,
    });

    const task3 = await Task.create({
      title: 'Design product catalog UI',
      description: 'Create responsive product listing and detail pages',
      project: project1._id,
      assignee: developer1._id,
      reporter: manager._id,
      status: 'inprogress',
      priority: 'high',
      labels: ['frontend', 'ui'],
      order: 0,
      subtasks: [
        { title: 'Create product card component', completed: true },
        { title: 'Implement grid layout', completed: true },
        { title: 'Add pagination', completed: false },
      ],
    });

    const task4 = await Task.create({
      title: 'Setup payment gateway integration',
      description: 'Integrate Stripe for payment processing',
      project: project1._id,
      assignee: developer2._id,
      reporter: admin._id,
      status: 'review',
      priority: 'critical',
      labels: ['backend', 'payment'],
      order: 0,
    });

    const task5 = await Task.create({
      title: 'Implement shopping cart functionality',
      description: 'Create cart state management and checkout flow',
      project: project1._id,
      assignee: developer1._id,
      reporter: manager._id,
      status: 'todo',
      priority: 'high',
      labels: ['frontend', 'feature'],
      order: 0,
    });

    const task6 = await Task.create({
      title: 'Add search and filter features',
      description: 'Implement product search with filters for category, price, rating',
      project: project1._id,
      assignee: null,
      reporter: manager._id,
      status: 'todo',
      priority: 'medium',
      labels: ['frontend', 'backend', 'feature'],
      order: 1,
    });

    const task7 = await Task.create({
      title: 'Write unit tests for API endpoints',
      description: 'Add comprehensive test coverage for all API routes',
      project: project1._id,
      assignee: developer2._id,
      reporter: admin._id,
      status: 'todo',
      priority: 'medium',
      labels: ['backend', 'testing'],
      order: 2,
    });

    // Create tasks for project 2
    const task8 = await Task.create({
      title: 'Setup React Native project',
      description: 'Initialize mobile app with Expo',
      project: project2._id,
      assignee: developer3._id,
      reporter: manager._id,
      status: 'done',
      priority: 'high',
      labels: ['mobile', 'setup'],
      order: 0,
    });

    const task9 = await Task.create({
      title: 'Implement navigation',
      description: 'Setup React Navigation with bottom tabs and stack navigator',
      project: project2._id,
      assignee: developer2._id,
      reporter: manager._id,
      status: 'inprogress',
      priority: 'high',
      labels: ['mobile', 'navigation'],
      order: 0,
    });

    const task10 = await Task.create({
      title: 'Create login screen',
      description: 'Design and implement mobile login/register UI',
      project: project2._id,
      assignee: developer3._id,
      reporter: manager._id,
      status: 'todo',
      priority: 'medium',
      labels: ['mobile', 'ui'],
      order: 0,
    });

    console.log('Tasks created');

    // Create comments
    await Comment.create({
      task: task3._id,
      author: manager._id,
      text: 'Looking great! Make sure it works well on mobile devices.',
    });

    await Comment.create({
      task: task3._id,
      author: developer1._id,
      text: 'Thanks! I will test on multiple screen sizes.',
    });

    await Comment.create({
      task: task4._id,
      author: admin._id,
      text: 'Please ensure PCI compliance for handling payment data.',
    });

    await Comment.create({
      task: task4._id,
      author: developer2._id,
      text: 'Using Stripe Elements for secure payment handling. No card data touches our servers.',
    });

    console.log('Comments created');

    console.log('\n=== Seed Data Summary ===');
    console.log(`Users: ${await User.countDocuments()}`);
    console.log(`Projects: ${await Project.countDocuments()}`);
    console.log(`Tasks: ${await Task.countDocuments()}`);
    console.log(`Comments: ${await Comment.countDocuments()}`);
    console.log('\n=== Demo Credentials ===');
    console.log('Admin:     admin@taskman.io     / Admin123!');
    console.log('Manager:   manager@taskman.io   / Manager123!');
    console.log('Developer: developer@taskman.io / Developer123!');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
