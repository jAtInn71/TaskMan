const Project = require('../models/Project');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all projects for current user
// @route   GET /api/v1/projects
// @access  Private
exports.getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [
      { 'members.userId': req.user.id },
      { createdBy: req.user.id },
    ],
    archived: false,
  })
    .populate('createdBy', 'name email avatarUrl')
    .populate('members.userId', 'name email avatarUrl')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: projects,
  });
});

// @desc    Create new project
// @route   POST /api/v1/projects
// @access  Private (Manager/Admin)
exports.createProject = asyncHandler(async (req, res) => {
  const { name, key, description, members = [] } = req.body;

  // Check if project key already exists
  const existingProject = await Project.findOne({ key: key.toUpperCase() });
  if (existingProject) {
    return res.status(400).json({
      success: false,
      message: 'Project key already exists',
    });
  }

  // Add creator as admin member if not already in members
  const creatorInMembers = members.some(
    (m) => m.userId.toString() === req.user.id.toString()
  );

  if (!creatorInMembers) {
    members.push({
      userId: req.user.id,
      role: 'admin',
    });
  }

  const project = await Project.create({
    name,
    key: key.toUpperCase(),
    description,
    members,
    createdBy: req.user.id,
  });

  const populatedProject = await Project.findById(project._id)
    .populate('createdBy', 'name email avatarUrl')
    .populate('members.userId', 'name email avatarUrl');

  res.status(201).json({
    success: true,
    data: populatedProject,
  });
});

// @desc    Get single project
// @route   GET /api/v1/projects/:id
// @access  Private
exports.getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('createdBy', 'name email avatarUrl')
    .populate('members.userId', 'name email avatarUrl');

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  // Check if user is a member
  if (!project.isMember(req.user.id)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied',
    });
  }

  res.json({
    success: true,
    data: project,
  });
});

// @desc    Update project
// @route   PUT /api/v1/projects/:id
// @access  Private (Project Manager/Admin)
exports.updateProject = asyncHandler(async (req, res) => {
  let project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  // Check if user has permission (project admin or manager/admin role)
  const memberRole = project.getMemberRole(req.user.id);
  if (
    memberRole !== 'admin' &&
    !['manager', 'admin'].includes(req.user.role)
  ) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this project',
    });
  }

  const { name, description, members } = req.body;

  if (name) project.name = name;
  if (description !== undefined) project.description = description;
  if (members) project.members = members;

  await project.save();

  project = await Project.findById(project._id)
    .populate('createdBy', 'name email avatarUrl')
    .populate('members.userId', 'name email avatarUrl');

  res.json({
    success: true,
    data: project,
  });
});

// @desc    Delete/Archive project
// @route   DELETE /api/v1/projects/:id
// @access  Private (Admin only)
exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found',
    });
  }

  // Only admins can delete projects
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Only admins can delete projects',
    });
  }

  // Archive instead of hard delete
  project.archived = true;
  await project.save();

  res.json({
    success: true,
    message: 'Project archived successfully',
  });
});
