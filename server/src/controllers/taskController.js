const Task = require('../models/Task');
const Comment = require('../models/Comment');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get tasks for a project with filters
// @route   GET /api/v1/projects/:projectId/tasks
// @access  Private
exports.getTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const {
    status,
    assignee,
    labels,
    search,
    sort = '-createdAt',
    page = 1,
    limit = 100,
  } = req.query;

  // Verify project exists and user is a member
  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  // Build query
  const query = { project: projectId };

  if (status) {
    query.status = status;
  }

  if (assignee) {
    query.assignee = assignee;
  }

  if (labels) {
    query.labels = { $in: labels.split(',') };
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await Task.countDocuments(query);
  const tasks = await Task.find(query)
    .populate('assignee', 'name email avatarUrl')
    .populate('reporter', 'name email avatarUrl')
    .sort(sort)
    .limit(limit * 1)
    .skip((page - 1) * limit);

  res.json({
    success: true,
    data: tasks,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Create new task
// @route   POST /api/v1/projects/:projectId/tasks
// @access  Private
exports.createTask = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { title, description, assignee, priority, labels, subtasks } = req.body;

  // Verify project exists and user is a member
  const project = await Project.findById(projectId);
  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  // Get the max order for new task
  const maxOrderTask = await Task.findOne({ project: projectId, status: 'todo' })
    .sort({ order: -1 })
    .limit(1);
  const order = maxOrderTask ? maxOrderTask.order + 1 : 0;

  const task = await Task.create({
    title,
    description,
    project: projectId,
    assignee: assignee || null,
    reporter: req.user.id,
    priority: priority || 'medium',
    labels: labels || [],
    subtasks: subtasks || [],
    order,
  });

  const populatedTask = await Task.findById(task._id)
    .populate('assignee', 'name email avatarUrl')
    .populate('reporter', 'name email avatarUrl');

  // Emit socket event (handled in socket.js)
  if (req.io) {
    req.io.to(`project:${projectId}`).emit('task:created', populatedTask);
  }

  res.status(201).json({
    success: true,
    data: populatedTask,
  });
});

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
exports.getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignee', 'name email avatarUrl')
    .populate('reporter', 'name email avatarUrl')
    .populate('project', 'name key');

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Verify user is a project member
  const project = await Project.findById(task.project._id);
  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  // Get comments
  const comments = await Comment.find({ task: task._id })
    .populate('author', 'name email avatarUrl')
    .sort({ createdAt: 1 });

  res.json({
    success: true,
    data: {
      ...task.toObject(),
      comments,
    },
  });
});

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = asyncHandler(async (req, res) => {
  let task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Verify user is a project member
  const project = await Project.findById(task.project);
  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  const {
    title,
    description,
    assignee,
    status,
    priority,
    labels,
    order,
    subtasks,
    dueDate,
    estimatedHours,
    actualHours,
    sharedWith,
  } = req.body;

  // Track if status changed for socket event
  const oldStatus = task.status;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (assignee !== undefined) task.assignee = assignee;
  if (status !== undefined) {
    task.status = status;
    // Mark as completed if moved to done
    if (status === 'done' && oldStatus !== 'done') {
      task.completedAt = new Date();
    } else if (status !== 'done') {
      task.completedAt = null;
    }
  }
  if (priority !== undefined) task.priority = priority;
  if (labels !== undefined) task.labels = labels;
  if (order !== undefined) task.order = order;
  if (subtasks !== undefined) task.subtasks = subtasks;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (estimatedHours !== undefined) task.estimatedHours = estimatedHours;
  if (actualHours !== undefined) task.actualHours = actualHours;
  if (sharedWith !== undefined) task.sharedWith = sharedWith;

  await task.save();

  task = await Task.findById(task._id)
    .populate('assignee', 'name email avatarUrl')
    .populate('reporter', 'name email avatarUrl')
    .populate('sharedWith', 'name email avatarUrl role');

  // Emit socket event
  if (req.io) {
    const eventType = oldStatus !== task.status ? 'task:moved' : 'task:updated';
    req.io.to(`project:${task.project}`).emit(eventType, task);
  }

  res.json({
    success: true,
    data: task,
  });
});

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Verify user is a project member
  const project = await Project.findById(task.project);
  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  const projectId = task.project;
  await task.deleteOne();

  // Delete associated comments
  await Comment.deleteMany({ task: req.params.id });

  // Emit socket event
  if (req.io) {
    req.io.to(`project:${projectId}`).emit('task:deleted', { id: req.params.id });
  }

  res.json({
    success: true,
    message: 'Task deleted successfully',
  });
});

// @desc    Add comment to task
// @route   POST /api/v1/tasks/:id/comments
// @access  Private
exports.addComment = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Verify user is a project member
  const project = await Project.findById(task.project);
  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  const { text } = req.body;

  const comment = await Comment.create({
    task: req.params.id,
    author: req.user.id,
    text,
  });

  const populatedComment = await Comment.findById(comment._id).populate(
    'author',
    'name email avatarUrl'
  );

  // Emit socket event
  if (req.io) {
    req.io.to(`project:${task.project}`).emit('comment:added', {
      taskId: req.params.id,
      comment: populatedComment,
    });
  }

  res.status(201).json({
    success: true,
    data: populatedComment,
  });
});

// @desc    Upload attachment to task
// @route   POST /api/v1/tasks/:id/attachments
// @access  Private
exports.uploadAttachment = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found',
    });
  }

  // Verify user is a project member
  const project = await Project.findById(task.project);
  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please upload a file',
    });
  }

  // Construct file URL (in production, use CDN or S3 URL)
  const fileUrl = `/uploads/${req.file.filename}`;

  task.attachments.push({
    filename: req.file.originalname,
    url: fileUrl,
    uploadedBy: req.user.id,
  });

  await task.save();

  const populatedTask = await Task.findById(task._id)
    .populate('assignee', 'name email avatarUrl')
    .populate('reporter', 'name email avatarUrl');

  // Emit socket event
  if (req.io) {
    req.io.to(`project:${task.project}`).emit('task:updated', populatedTask);
  }

  res.json({
    success: true,
    data: populatedTask,
    message: 'File uploaded successfully',
  });
});
