const express = require('express');
const {
  getDashboard,
  getMemberPerformance,
  getUserDetails,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getProjectAnalytics,
  getAllProjects,
  updateProjectMember,
  addProjectMember,
  removeProjectMember,
  getTasksWithDeadlines,
  updateTaskDeadline,
} = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// All routes require admin role
router.use(protect);
router.use(requireRole('admin'));

// Dashboard and analytics
router.get('/dashboard', getDashboard);
router.get('/performance', getMemberPerformance);

// User management
router.get('/users', getAllUsers);
router.get('/users/:userId', getUserDetails);
router.put('/users/:userId/role', updateUserRole);
router.delete('/users/:userId', deleteUser);

// Project management
router.get('/projects', getAllProjects);
router.get('/projects/:projectId/analytics', getProjectAnalytics);
router.put('/projects/:projectId/members/:userId', updateProjectMember);
router.post('/projects/:projectId/members', addProjectMember);
router.delete('/projects/:projectId/members/:userId', removeProjectMember);

// Task deadline management
router.get('/tasks/deadlines', getTasksWithDeadlines);
router.put('/tasks/:taskId/deadline', updateTaskDeadline);

module.exports = router;
