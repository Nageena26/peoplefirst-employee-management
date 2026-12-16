
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { clean, emailOK } from '../utils/validate.js';

const r = Router();

const token = u =>
  jwt.sign(
    { id: u._id, role: u.role },
    process.env.JWT_SECRET,
    { expiresIn: '12h' }
  );

// Public registration is disabled.
// Only an authenticated Admin will create accounts.

r.post('/login', async (req, res, next) => {
  try {
    const email = clean(req.body.email).toLowerCase();
    const password = req.body.password;

    if (!emailOK(email) || typeof password !== 'string' || !password) {
      return res.status(400).json({
        message: 'Enter your email and password.'
      });
    }

    const u = await User.findOne({ email }).select('+password');

    if (!u || !(await u.comparePassword(password))) {
      return res.status(401).json({
        message: 'Incorrect email or password.'
      });
    }

    if (u.status === 'Inactive') {
      return res.status(403).json({
        message: 'Your account is inactive. Contact your administrator.'
      });
    }

    res.json({
      token: token(u),
      user: u.toSafeObject(),
      mustChangePassword: u.mustChangePassword
    });
  } catch (e) {
    next(e);
  }
});

// Current logged-in user
r.get('/me', protect, (req, res) => {
  res.json({
    user: req.user.toSafeObject()
  });
});

// Change password
r.post('/change-password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        message: 'Enter your current password and a new password of at least 8 characters.'
      });
    }

    const user = await User.findById(req.user._id).select('+password');

    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({
        message: 'Current password is incorrect.'
      });
    }

    user.password = newPassword;
    user.mustChangePassword = false;

    await user.save();

    res.json({
      message: 'Password changed successfully.'
    });
  } catch (e) {
    next(e);
  }
});

export default r;
