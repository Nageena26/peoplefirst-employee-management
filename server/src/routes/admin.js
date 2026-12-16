
import { Router } from 'express';
import crypto from 'crypto';
import User from '../models/User.js';
import {
  protect,
  adminOnly,
  passwordChangeRequired
} from '../middleware/auth.js';
import { clean, emailOK } from '../utils/validate.js';

const r = Router();

r.use(protect, passwordChangeRequired, adminOnly);

// Generate a unique Employee ID
async function generateEmployeeCode() {
  let code;

  do {
    code = `PF${crypto.randomInt(100000, 1000000)}`;
  } while (await User.exists({ employeeCode: code }));

  return code;
}

// Generate a temporary password
function generateTemporaryPassword() {
  return crypto.randomBytes(12).toString('base64url');
}

// Prevent removal of the last active Admin
async function protectLastAdmin(user, changes = {}) {
  const removesAdminAccess =
    user.role === 'admin' &&
    (
      (changes.role && changes.role !== 'admin') ||
      (changes.status && changes.status !== 'Active')
    );

  if (!removesAdminAccess) return false;

  const activeAdmins = await User.countDocuments({
    role: 'admin',
    status: 'Active'
  });

  return activeAdmins <= 1;
}

// List all organisation accounts
r.get('/users', async (req, res, next) => {
  try {
    // Find all inactive managers
    const inactiveManagers = await User.find({
      role: 'manager',
      status: 'Inactive'
    }).select('_id');

    // Unassign employees who still reference inactive managers
    if (inactiveManagers.length > 0) {
      await User.updateMany(
        {
          role: 'employee',
          manager: {
            $in: inactiveManagers.map(manager => manager._id)
          }
        },
        {
          $set: { manager: null }
        }
      );
    }

    const users = await User.find()
      .populate('manager', 'name employeeCode email status')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (e) {
    next(e);
  }
});

// Create an account
r.post('/users', async (req, res, next) => {
  try {
    const {
      name,
      email,
      role,
      department,
      jobTitle,
      phone
    } = req.body;

    const normalizedName = clean(name);
    const normalizedEmail = clean(email).toLowerCase();

    if (!normalizedName || normalizedName.length > 80) {
      return res.status(400).json({
        message: 'Enter a valid name.'
      });
    }

    if (!emailOK(normalizedEmail)) {
      return res.status(400).json({
        message: 'Enter a valid email address.'
      });
    }

    if (!['admin', 'manager', 'employee'].includes(role)) {
      return res.status(400).json({
        message: 'Select a valid role.'
      });
    }

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({
        message: 'This email is already registered.'
      });
    }

    const temporaryPassword = generateTemporaryPassword();

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: temporaryPassword,
      role,
      employeeCode: await generateEmployeeCode(),
      department: clean(department) || 'General',
      jobTitle: clean(jobTitle) || role,
      phone: clean(phone),
      status: 'Active',
      manager: null,
      mustChangePassword: true
    });

    res.status(201).json({
      message: 'Account created successfully.',
      user: user.toSafeObject(),
      temporaryPassword
    });
  } catch (e) {
    next(e);
  }
});

// Edit account details and role
r.patch('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    const {
      name,
      email,
      role,
      department,
      jobTitle,
      phone
    } = req.body;

    if (name !== undefined) {
      const value = clean(name);

      if (!value || value.length > 80) {
        return res.status(400).json({
          message: 'Enter a valid name.'
        });
      }

      user.name = value;
    }

    if (email !== undefined) {
      const value = clean(email).toLowerCase();

      if (!emailOK(value)) {
        return res.status(400).json({
          message: 'Enter a valid email address.'
        });
      }

      const duplicate = await User.findOne({
        email: value,
        _id: { $ne: user._id }
      });

      if (duplicate) {
        return res.status(409).json({
          message: 'Email is already in use.'
        });
      }

      user.email = value;
    }

    if (role !== undefined) {
      if (!['admin', 'manager', 'employee'].includes(role)) {
        return res.status(400).json({
          message: 'Invalid role.'
        });
      }

      if (user._id.equals(req.user._id) && role !== 'admin') {
        return res.status(400).json({
          message: 'You cannot change your own Admin role.'
        });
      }

      if (await protectLastAdmin(user, { role })) {
        return res.status(409).json({
          message: 'The last active Admin cannot be demoted.'
        });
      }

      // If a manager loses their role, unassign their employees.
      if (user.role === 'manager' && role !== 'manager') {
        await User.updateMany(
          {
            role: 'employee',
            manager: user._id
          },
          {
            $set: { manager: null }
          }
        );
      }

      user.role = role;

      if (role !== 'employee') {
        user.manager = null;
      }
    }

    if (department !== undefined) {
      user.department = clean(department) || 'General';
    }

    if (jobTitle !== undefined) {
      user.jobTitle = clean(jobTitle) || user.role;
    }

    if (phone !== undefined) {
      user.phone = clean(phone);
    }

    await user.save();

    res.json({
      message: 'Account details updated successfully.',
      user: user.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Reset password and issue a new temporary password
r.post('/users/:id/reset-password', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    if (user.status === 'Inactive') {
      return res.status(400).json({
        message: 'Reactivate this account before resetting its password.'
      });
    }

    const temporaryPassword = generateTemporaryPassword();

    user.password = temporaryPassword;
    user.mustChangePassword = true;

    await user.save();

    res.json({
      message: 'Temporary password generated. Share it securely with the user.',
      temporaryPassword
    });
  } catch (e) {
    next(e);
  }
});

// Change employment/account status
r.patch('/status/:id', async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['Active', 'On Leave', 'Inactive'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid account status.'
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    if (user._id.equals(req.user._id) && status !== 'Active') {
      return res.status(400).json({
        message: 'You cannot deactivate your own account.'
      });
    }

    if (await protectLastAdmin(user, { status })) {
      return res.status(409).json({
        message: 'The last active Admin cannot be deactivated.'
      });
    }

    // Deactivate manager and unassign all their employees.
    if (
      user.role === 'manager' &&
      status === 'Inactive' &&
      user.status !== 'Inactive'
    ) {
      await User.updateMany(
        {
          role: 'employee',
          manager: user._id
        },
        {
          $set: { manager: null }
        }
      );
    }

    user.status = status;

    if (status === 'Inactive') {
      user.manager = null;
    }

    await user.save();

    res.json({
      message:
        user.role === 'manager' && status === 'Inactive'
          ? 'Manager deactivated. Their employees are now unassigned.'
          : `Account status changed to ${status}.`,
      user: user.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Assign an unassigned employee to an active manager
r.patch('/assign/:employeeId', async (req, res, next) => {
  try {
    const { managerId } = req.body;

    const manager = await User.findOne({
      _id: managerId,
      role: 'manager',
      status: 'Active'
    });

    if (!manager) {
      return res.status(404).json({
        message: 'Active manager not found.'
      });
    }

    const employee = await User.findOneAndUpdate(
      {
        _id: req.params.employeeId,
        role: 'employee',
        status: 'Active',
        manager: null
      },
      {
        $set: { manager: manager._id }
      },
      { new: true }
    );

    if (!employee) {
      return res.status(409).json({
        message: 'Employee not found, inactive, or already assigned.'
      });
    }

    res.json({
      message: 'Employee assigned successfully.',
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Transfer employee to another active manager
r.patch('/transfer/:employeeId', async (req, res, next) => {
  try {
    const { managerId } = req.body;

    const manager = await User.findOne({
      _id: managerId,
      role: 'manager',
      status: 'Active'
    });

    if (!manager) {
      return res.status(404).json({
        message: 'Active manager not found.'
      });
    }

    const employee = await User.findOneAndUpdate(
      {
        _id: req.params.employeeId,
        role: 'employee',
        status: 'Active'
      },
      {
        $set: { manager: manager._id }
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        message: 'Active employee not found.'
      });
    }

    res.json({
      message: 'Employee transferred successfully.',
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Deactivate employee and preserve account history
r.patch('/terminate/:employeeId', async (req, res, next) => {
  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: req.params.employeeId,
        role: 'employee',
        status: { $ne: 'Inactive' }
      },
      {
        $set: {
          status: 'Inactive',
          manager: null
        }
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found or already inactive.'
      });
    }

    res.json({
      message: 'Employee deactivated successfully.',
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Permanently delete an employee account only
r.delete('/users/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    if (user.role !== 'employee') {
      return res.status(403).json({
        message: 'Permanent deletion is currently allowed only for Employee accounts.'
      });
    }

    await User.deleteOne({ _id: user._id });

    res.json({
      message: 'Employee account permanently deleted.'
    });
  } catch (e) {
    next(e);
  }
});

export default r;
