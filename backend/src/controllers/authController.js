const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const inMemoryStore = require('../services/inMemoryStore');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'shawty_dev_secret', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide full name, email, and password',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 8 characters long',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (mongoose.connection.readyState === 1) {
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'An account with this email already exists',
        });
      }

      const user = await User.create({
        name: fullName.trim(),
        email: normalizedEmail,
        password,
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        success: true,
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          token,
        },
      });
    } else {
      // In-memory fallback
      const existingUser = inMemoryStore.findUserByEmail(normalizedEmail);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'An account with this email already exists',
        });
      }

      const user = await inMemoryStore.createUser({
        name: fullName.trim(),
        email: normalizedEmail,
        password,
      });

      const token = generateToken(user._id || user.id);

      return res.status(201).json({
        success: true,
        data: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          token,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: normalizedEmail });
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password. Please try again.',
        });
      }

      const token = generateToken(user._id);
      return res.status(200).json({
        success: true,
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          token,
        },
      });
    } else {
      // In-memory fallback
      const user = inMemoryStore.findUserByEmail(normalizedEmail);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password. Please try again.',
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password. Please try again.',
        });
      }

      const token = generateToken(user._id || user.id);
      return res.status(200).json({
        success: true,
        data: {
          id: user._id || user.id,
          name: user.name,
          email: user.email,
          token,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.user,
  });
};

module.exports = { signup, login, getMe };
