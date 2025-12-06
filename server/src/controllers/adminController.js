const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

// @desc    Get dashboard analytics
// @route   GET /api/v1/admin/dashboard
// @access  Private (Admin only)
exports.getDashboard = asyncHandler(async (req, res) => {
  // User statistics
  const totalUsers = await User.countDocuments();
  const usersByRole = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 },
      },
    },
  ]);

  const activeUsers = await User.countDocuments({ isActive: true });

  // Project statistics
  const totalProjects = await Project.countDocuments();
  const projectsCreatedThisMonth = await Project.countDocuments({
    createdAt: {
      $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    },
  });

  // Task statistics
  const totalTasks = await Task.countDocuments();
  const tasksByStatus = await Task.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const tasksByPriority = await Task.aggregate([
    {
      $group: {
        _id: '$priority',
        count: { $sum: 1 },
      },
    },
  ]);

  const overdueTasks = await Task.countDocuments({
    dueDate: { $lt: new Date() },
    status: { $ne: 'done' },
  });

  const tasksCompletedThisMonth = await Task.countDocuments({
    status: 'done',
    completedAt: {
      $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    },
  });

  // Calculate completion rate
  const completedTasks = await Task.countDocuments({ status: 'done' });
  const completionRate = totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : 0;

  // Recent activities
  const recentActivities = await Activity.find()
    .populate('user', 'name email avatarUrl')
    .populate('project', 'name key')
    .sort({ createdAt: -1 })
    .limit(20);

  res.json({
    success: true,
    data: {
      users: {
        total: totalUsers,
        active: activeUsers,
        byRole: usersByRole,
      },
      projects: {
        total: totalProjects,
        createdThisMonth: projectsCreatedThisMonth,
      },
      tasks: {
        total: totalTasks,
        byStatus: tasksByStatus,
        byPriority: tasksByPriority,
        overdue: overdueTasks,
        completedThisMonth: tasksCompletedThisMonth,
        completionRate,
      },
      recentActivities,
    },
  });
});

// @desc    Get member performance analytics
// @route   GET /api/v1/admin/performance
// @access  Private (Admin only)
exports.getMemberPerformance = asyncHandler(async (req, res) => {
  const { startDate, endDate, projectId } = req.query;

  const dateFilter = {};
  if (startDate || endDate) {
    dateFilter.createdAt = {};
    if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
    if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
  }

  const taskFilter = { ...dateFilter };
  if (projectId) taskFilter.project = projectId;

  // Get all users with their task statistics
  const users = await User.find().select('name email role avatarUrl');

  const performanceData = await Promise.all(
    users.map(async (user) => {
      const userTaskFilter = { ...taskFilter, assignee: user._id };

      const assignedTasks = await Task.countDocuments(userTaskFilter);
      const completedTasks = await Task.countDocuments({
        ...userTaskFilter,
        status: 'done',
      });
      const inProgressTasks = await Task.countDocuments({
        ...userTaskFilter,
        status: 'inprogress',
      });
      const overdueTasks = await Task.countDocuments({
        ...userTaskFilter,
        dueDate: { $lt: new Date() },
        status: { $ne: 'done' },
      });

      // Calculate average completion time
      const completedTasksWithTime = await Task.find({
        ...userTaskFilter,
        status: 'done',
        completedAt: { $ne: null },
      }).select('createdAt completedAt');

      let avgCompletionTime = 0;
      if (completedTasksWithTime.length > 0) {
        const totalTime = completedTasksWithTime.reduce((sum, task) => {
          const diff = task.completedAt - task.createdAt;
          return sum + diff;
        }, 0);
        avgCompletionTime = Math.round(totalTime / completedTasksWithTime.length / (1000 * 60 * 60)); // in hours
      }

      // Get tasks by priority
      const tasksByPriority = await Task.aggregate([
        { $match: userTaskFilter },
        {
          $group: {
            _id: '$priority',
            count: { $sum: 1 },
          },
        },
      ]);

      // Calculate completion rate
      const completionRate = assignedTasks > 0 ? ((completedTasks / assignedTasks) * 100).toFixed(2) : 0;

      // Get projects involved
      const projects = await Task.distinct('project', userTaskFilter);

      return {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl,
        },
        stats: {
          assignedTasks,
          completedTasks,
          inProgressTasks,
          overdueTasks,
          completionRate: parseFloat(completionRate),
          avgCompletionTime,
          tasksByPriority,
          projectsInvolved: projects.length,
        },
      };
    })
  );

  // Sort by completion rate
  performanceData.sort((a, b) => b.stats.completionRate - a.stats.completionRate);

  res.json({
    success: true,
    data: performanceData,
  });
});

// @desc    Get user details with full analytics
// @route   GET /api/v1/admin/users/:userId
// @access  Private (Admin only)
exports.getUserDetails = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Get user's projects
  const projects = await Project.find({ 'members.userId': user._id })
    .select('name key description')
    .populate('createdBy', 'name email');

  // Get user's tasks
  const tasks = await Task.find({ assignee: user._id })
    .populate('project', 'name key')
    .populate('reporter', 'name email')
    .sort({ createdAt: -1 });

  // Get user's activities
  const activities = await Activity.find({ user: user._id })
    .populate('project', 'name key')
    .sort({ createdAt: -1 })
    .limit(50);

  // Task statistics
  const taskStats = {
    total: tasks.length,
    byStatus: await Task.aggregate([
      { $match: { assignee: user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    byPriority: await Task.aggregate([
      { $match: { assignee: user._id } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    overdue: await Task.countDocuments({
      assignee: user._id,
      dueDate: { $lt: new Date() },
      status: { $ne: 'done' },
    }),
  };

  res.json({
    success: true,
    data: {
      user,
      projects,
      tasks,
      activities,
      taskStats,
    },
  });
});

// @desc    Get all users (for admin management)
// @route   GET /api/v1/admin/users
// @access  Private (Admin only)
exports.getAllUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 50 } = req.query;

  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await User.countDocuments(query);

  res.json({
    success: true,
    data: users,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Update user role
// @route   PUT /api/v1/admin/users/:userId/role
// @access  Private (Admin only)
exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!['developer', 'manager', 'admin'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid role',
    });
  }

  const user = await User.findByIdAndUpdate(
    req.params.userId,
    { role },
    { new: true, runValidators: true }
  ).select('-passwordHash');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  res.json({
    success: true,
    data: user,
  });
});

// @desc    Delete user
// @route   DELETE /api/v1/admin/users/:userId
// @access  Private (Admin only)
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found',
    });
  }

  // Remove user from all projects
  await Project.updateMany(
    { 'members.userId': user._id },
    { $pull: { members: { userId: user._id } } }
  );

  // Unassign user from all tasks
  await Task.updateMany({ assignee: user._id }, { assignee: null });

  await user.deleteOne();

  res.json({
    success: true,
    message: 'User deleted successfully',
  });
});

// @desc    Get project analytics
// @route   GET /api/v1/admin/projects/:projectId/analytics
// @access  Private (Admin only)
exports.getProjectAnalytics = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.projectId)
    .populate('members.userId', 'name email role avatarUrl')
    .populate('createdBy', 'name email');

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  // Task statistics
  const totalTasks = await Task.countDocuments({ project: project._id });
  const tasksByStatus = await Task.aggregate([
    { $match: { project: project._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const tasksByPriority = await Task.aggregate([
    { $match: { project: project._id } },
    { $group: { _id: '$priority', count: { $sum: 1 } } },
  ]);

  const tasksByMember = await Task.aggregate([
    { $match: { project: project._id } },
    { $group: { _id: '$assignee', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        user: { name: '$user.name', email: '$user.email' },
        count: 1,
      },
    },
  ]);

  const overdueTasks = await Task.countDocuments({
    project: project._id,
    dueDate: { $lt: new Date() },
    status: { $ne: 'done' },
  });

  // Calculate velocity (tasks completed per week)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const completedLast30Days = await Task.countDocuments({
    project: project._id,
    status: 'done',
    completedAt: { $gte: thirtyDaysAgo },
  });

  const velocity = (completedLast30Days / 4).toFixed(2); // per week

  res.json({
    success: true,
    data: {
      project,
      stats: {
        totalTasks,
        tasksByStatus,
        tasksByPriority,
        tasksByMember,
        overdueTasks,
        velocity,
      },
    },
  });
});

// @desc    Get all projects with task details
// @route   GET /api/v1/admin/projects
// @access  Private (Admin only)
exports.getAllProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find()
    .populate('createdBy', 'name email role')
    .populate('members.userId', 'name email role avatarUrl')
    .sort({ createdAt: -1 });

  // Get task statistics for each project
  const projectsWithStats = await Promise.all(
    projects.map(async (project) => {
      const totalTasks = await Task.countDocuments({ project: project._id });
      const completedTasks = await Task.countDocuments({
        project: project._id,
        status: 'done',
      });
      const overdueTasks = await Task.countDocuments({
        project: project._id,
        dueDate: { $lt: new Date() },
        status: { $ne: 'done' },
      });

      // Get upcoming deadlines
      const upcomingDeadlines = await Task.find({
        project: project._id,
        dueDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
        status: { $ne: 'done' },
      })
        .populate('assignedTo', 'name email')
        .sort({ dueDate: 1 })
        .limit(5);

      return {
        ...project.toObject(),
        stats: {
          totalTasks,
          completedTasks,
          overdueTasks,
          completionRate: totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : 0,
        },
        upcomingDeadlines,
      };
    })
  );

  res.json({
    success: true,
    data: projectsWithStats,
  });
});

// @desc    Update project member role
// @route   PUT /api/v1/admin/projects/:projectId/members/:userId
// @access  Private (Admin only)
exports.updateProjectMember = asyncHandler(async (req, res) => {
  const { projectId, userId } = req.params;
  const { role } = req.body;

  if (!['admin', 'manager', 'developer'].includes(role)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid role',
    });
  }

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  // Find and update member
  const memberIndex = project.members.findIndex(
    (m) => m.userId.toString() === userId
  );

  if (memberIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'User is not a member of this project',
    });
  }

  project.members[memberIndex].role = role;
  await project.save();

  const updatedProject = await Project.findById(projectId)
    .populate('members.userId', 'name email role avatarUrl');

  res.json({
    success: true,
    data: updatedProject,
  });
});

// @desc    Add member to project
// @route   POST /api/v1/admin/projects/:projectId/members
// @access  Private (Admin only)
exports.addProjectMember = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { userId, role } = req.body;

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  // Check if user is already a member
  const isMember = project.members.some(
    (m) => m.userId.toString() === userId
  );

  if (isMember) {
    return res.status(400).json({
      success: false,
      message: 'User is already a member',
    });
  }

  project.members.push({
    userId,
    role: role || 'developer',
  });

  await project.save();

  const updatedProject = await Project.findById(projectId)
    .populate('members.userId', 'name email role avatarUrl');

  res.json({
    success: true,
    data: updatedProject,
  });
});

// @desc    Remove member from project
// @route   DELETE /api/v1/admin/projects/:projectId/members/:userId
// @access  Private (Admin only)
exports.removeProjectMember = asyncHandler(async (req, res) => {
  const { projectId, userId } = req.params;

  const project = await Project.findById(projectId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  project.members = project.members.filter(
    (m) => m.userId.toString() !== userId
  );

  await project.save();

  const updatedProject = await Project.findById(projectId)
    .populate('members.userId', 'name email role avatarUrl');

  res.json({
    success: true,
    data: updatedProject,
  });
});

// @desc    Get all tasks with deadlines
// @route   GET /api/v1/admin/tasks/deadlines
// @access  Private (Admin only)
exports.getTasksWithDeadlines = asyncHandler(async (req, res) => {
  const { status, overdue } = req.query;

  const query = { dueDate: { $ne: null } };

  if (status) {
    query.status = status;
  }

  if (overdue === 'true') {
    query.dueDate = { $lt: new Date() };
    query.status = { $ne: 'done' };
  }

  const tasks = await Task.find(query)
    .populate('project', 'name key')
    .populate('assignedTo', 'name email role avatarUrl')
    .populate('reporter', 'name email')
    .sort({ dueDate: 1 });

  res.json({
    success: true,
    data: tasks,
  });
});

// @desc    Update task deadline
// @route   PUT /api/v1/admin/tasks/:taskId/deadline
// @access  Private (Admin only)
exports.updateTaskDeadline = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { dueDate, estimatedHours } = req.body;

  const task = await Task.findByIdAndUpdate(
    taskId,
    { dueDate, estimatedHours },
    { new: true, runValidators: true }
  )
    .populate('project', 'name key')
    .populate('assignedTo', 'name email role avatarUrl')
    .populate('reporter', 'name email');

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  res.json({
    success: true,
    data: task,
  });
});
