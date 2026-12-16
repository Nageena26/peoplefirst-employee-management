
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;

    if (!token) {
      return res.status(401).json({
        message: 'Please sign in to continue.'
      });
    }

    const p = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(p.id);

    if (!user) {
      return res.status(401).json({
        message: 'Account no longer exists.'
      });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({
        message: 'Your account is inactive. Contact your administrator.'
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      message: 'Session invalid or expired. Please sign in again.'
    });
  }
}

// Block access until the temporary password is changed.
export function passwordChangeRequired(req, res, next) {
  if (req.user?.mustChangePassword) {
    return res.status(403).json({
      code: 'PASSWORD_CHANGE_REQUIRED',
      message: 'Please change your temporary password before continuing.'
    });
  }

  next();
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      message: 'Administrator access is required.'
    });
  }
  next();
}

export function managerOnly(req, res, next) {
  if (req.user?.role !== 'manager') {
    return res.status(403).json({
      message: 'Manager access is required.'
    });
  }
  next();
}

export function employeeOnly(req, res, next) {
  if (req.user?.role !== 'employee') {
    return res.status(403).json({
      message: 'Employee access is required.'
    });
  }
  next();
}
