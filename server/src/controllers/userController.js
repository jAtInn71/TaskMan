const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all users with search and pagination
// @route   GET /api/v1/users
// @access  Private
exports.getUsers = asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 50 } = req.query;

  const query = {};

  // Search by name or email
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-passwordHash')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ name: 1 });

  res.json({
    success: true,
    data: users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get single user
// @route   GET /api/v1/users/:id
// @access  Private
exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash');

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
