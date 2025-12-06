const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken, setTokenCookie, clearTokenCookie } = require('../utils/jwt');

// @desc    Register new user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    return res.status(400).json({
      success: false,
      message: 'User already exists with this email',
    });
  }

  // Create user
  const user = await User.create({
    name,
    email,
    passwordHash: password, // Will be hashed by pre-save hook
    role: role || 'developer',
  });

  // Generate token and set cookie
  const token = generateToken(user._id);
  setTokenCookie(res, token);

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      token, // Also return in body for non-cookie scenarios
    },
  });
});

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user and include password for comparison
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });
  }

  // Check password
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });
  }

  // Generate token and set cookie
  const token = generateToken(user._id);
  setTokenCookie(res, token);

  res.json({
    success: true,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
      },
      token, // Also return in body for non-cookie scenarios
    },
  });
});

// @desc    Logout user
// @route   POST /api/v1/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// @desc    Get current user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  res.json({
    success: true,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    },
  });
});

// @desc    Upgrade user to admin (with payment)
// @route   POST /api/v1/auth/upgrade-to-admin
// @access  Private
exports.upgradeToAdmin = asyncHandler(async (req, res) => {
  const { plan, paymentMethod, amount } = req.body;

  const user = await User.findById(req.user.id);

  if (user.role === 'admin') {
    return res.status(400).json({
      success: false,
      message: 'You are already an admin',
    });
  }

  // Validate payment details
  if (!plan || !paymentMethod || !amount) {
    return res.status(400).json({
      success: false,
      message: 'Payment details required',
    });
  }

  // Validate plan pricing
  const validPlans = {
    monthly: 49.99,
    yearly: 499.99,
    lifetime: 1999.99,
  };

  if (!validPlans[plan] || amount !== validPlans[plan]) {
    return res.status(400).json({
      success: false,
      message: 'Invalid plan or amount',
    });
  }

  // TODO: Integrate with real payment gateway (Stripe, PayPal, etc.)
  // For now, we'll simulate successful payment
  // In production, verify payment with gateway before upgrading

  // Upgrade user to admin
  user.role = 'admin';
  await user.save();

  // TODO: Create payment record in database
  // TODO: Send confirmation email
  // TODO: Log the transaction

  res.json({
    success: true,
    message: 'Successfully upgraded to admin',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      transaction: {
        plan,
        amount,
        paymentMethod,
        date: new Date(),
      },
    },
  });
});
