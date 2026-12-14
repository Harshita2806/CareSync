const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { store } = require('../config/memoryStore');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied: No authentication token provided.'
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'caresync_super_secret_jwt_key_2026'
    );

    if (global.isUsingRealMongo) {
      req.user = await User.findById(decoded.id).select('-password');
    } else {
      const user = store.users.find((u) => u._id.toString() === decoded.id.toString());
      if (user) {
        const { password, ...safeUser } = user;
        req.user = safeUser;
      }
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};

module.exports = { protect };
