const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { store, generateId } = require('../config/memoryStore');
const { healthEvents } = require('../services/eventService');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'caresync_super_secret_jwt_key_2026',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

// Calculate BMI virtual helper for memory mode
const calculateBmi = (weight, height) => {
  if (!weight || !height) return { bmi: null, bmiCategory: 'Unknown' };
  const hMeters = height / 100;
  const bmi = Number((weight / (hMeters * hMeters)).toFixed(1));
  let bmiCategory = 'Normal weight';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 29.9) bmiCategory = 'Overweight';
  else if (bmi >= 30) bmiCategory = 'Obese';
  return { bmi, bmiCategory };
};

const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, gender, height, weight } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password.'
      });
    }

    if (global.isUsingRealMongo) {
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists.'
        });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: role || 'patient',
        phone: phone || '',
        gender: gender || '',
        height: height || 170,
        weight: weight || 65
      });

      const token = generateToken(user._id);

      healthEvents.emit('USER_REGISTERED', {
        userId: user._id,
        email: user.email,
        role: user.role
      });

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          gender: user.gender,
          phone: user.phone,
          bmi: user.bmi,
          bmiCategory: user.bmiCategory
        }
      });
    } else {
      // Memory Store Mode
      const userExists = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists.'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const { bmi, bmiCategory } = calculateBmi(weight || 65, height || 170);

      const newUser = {
        _id: generateId(),
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: role || 'patient',
        phone: phone || '',
        gender: gender || '',
        height: height || 170,
        weight: weight || 65,
        allergies: [],
        chronicConditions: [],
        emergencyContact: { name: '', phone: '', relation: '' },
        bmi,
        bmiCategory,
        createdAt: new Date().toISOString()
      };

      store.users.push(newUser);
      const token = generateToken(newUser._id);

      healthEvents.emit('USER_REGISTERED', {
        userId: newUser._id,
        email: newUser.email,
        role: newUser.role
      });

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          gender: newUser.gender,
          phone: newUser.phone,
          bmi: newUser.bmi,
          bmiCategory: newUser.bmiCategory
        }
      });
    }
  } catch (err) {
    next(err);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    if (global.isUsingRealMongo) {
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password credentials.'
        });
      }

      const token = generateToken(user._id);
      return res.status(200).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          gender: user.gender,
          phone: user.phone,
          bmi: user.bmi,
          bmiCategory: user.bmiCategory,
          bloodGroup: user.bloodGroup,
          height: user.height,
          weight: user.weight
        }
      });
    } else {
      // Memory Store Mode
      const user = store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password credentials.'
        });
      }

      const token = generateToken(user._id);
      return res.status(200).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          gender: user.gender,
          phone: user.phone,
          bmi: user.bmi,
          bmiCategory: user.bmiCategory,
          bloodGroup: user.bloodGroup,
          height: user.height,
          weight: user.weight
        }
      });
    }
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    if (global.isUsingRealMongo) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      return res.status(200).json({ success: true, user });
    } else {
      const user = store.users.find((u) => u._id.toString() === (req.user._id || req.user.id).toString());
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      const { password, ...safeUser } = user;
      return res.status(200).json({ success: true, user: safeUser });
    }
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    if (global.isUsingRealMongo) {
      const fieldsToUpdate = { ...req.body };
      delete fieldsToUpdate.password;
      delete fieldsToUpdate.email;

      const updatedUser = await User.findByIdAndUpdate(userId, fieldsToUpdate, {
        new: true,
        runValidators: true
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser
      });
    } else {
      const index = store.users.findIndex((u) => u._id.toString() === userId.toString());
      if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });

      const current = store.users[index];
      const weight = req.body.weight !== undefined ? Number(req.body.weight) : current.weight;
      const height = req.body.height !== undefined ? Number(req.body.height) : current.height;
      const { bmi, bmiCategory } = calculateBmi(weight, height);

      store.users[index] = {
        ...current,
        ...req.body,
        weight,
        height,
        bmi,
        bmiCategory,
        emergencyContact: {
          ...current.emergencyContact,
          ...(req.body.emergencyContact || {})
        }
      };

      const { password, ...safeUpdated } = store.users[index];
      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: safeUpdated
      });
    }
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile
};
