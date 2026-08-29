const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // First ever user gets admin role automatically
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? 'admin' : 'user';

    const user = await User.create({ name, email, password, role });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: role === 'admin'
        ? 'Account created as Admin (first user).'
        : 'Account created successfully.',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

/**
 * Promote a user to admin using a secret key.
 * POST /api/auth/make-admin  { email, secretKey }
 * secretKey must match ADMIN_SECRET env var (or JWT_SECRET as fallback)
 */
const makeAdmin = async (req, res, next) => {
  try {
    const { email, secretKey } = req.body;
    const validSecret = process.env.ADMIN_SECRET || process.env.JWT_SECRET;

    if (!secretKey || secretKey !== validSecret) {
      return res.status(403).json({ success: false, message: 'Invalid secret key.' });
    }

    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, message: `${email} is now an admin.`, user: user.toJSON() });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, makeAdmin };
