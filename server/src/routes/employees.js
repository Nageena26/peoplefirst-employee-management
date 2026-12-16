
import { Router } from 'express';
import User from '../models/User.js';
import { protect, managerOnly } from '../middleware/auth.js';
import { clean, emailOK, validateEmployee } from '../utils/validate.js';

const r = Router();

r.use(protect);

// Get employees belonging to the logged-in manager
r.get('/', async (req, res, next) => {
  try {
    if (req.user.role === 'employee') {
      return res.json({
        employees: [req.user.toSafeObject()]
      });
    }

    const employees = await User.find({
      role: 'employee',
      manager: req.user._id
    }).sort({ createdAt: -1 });

    res.json({ employees });
  } catch (e) {
    next(e);
  }
});

// Dashboard statistics
r.get('/stats/summary', managerOnly, async (req, res, next) => {
  try {
    const employees = await User.find({
      role: 'employee',
      manager: req.user._id
    }).select('status department');

    const departments = {};

    employees.forEach(employee => {
      departments[employee.department] =
        (departments[employee.department] || 0) + 1;
    });

    res.json({
      total: employees.length,
      active: employees.filter(x => x.status === 'Active').length,
      onLeave: employees.filter(x => x.status === 'On Leave').length,
      inactive: employees.filter(x => x.status === 'Inactive').length,
      departments
    });
  } catch (e) {
    next(e);
  }
});

// Create employee
r.post('/', managerOnly, async (req, res, next) => {
  try {
    const msg = validateEmployee(req.body);
    if (msg) {
      return res.status(400).json({ message: msg });
    }

    const {
      name,
      email,
      department,
      jobTitle,
      phone = '',
      status = 'Active',
      employeeCode = '',
      password
    } = req.body;

    const normalized = clean(email).toLowerCase();

    if (!emailOK(normalized)) {
      return res.status(400).json({
        message: 'Enter a valid email address.'
      });
    }

    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        message: 'Set a temporary password of at least 8 characters.'
      });
    }

    if (await User.exists({ email: normalized })) {
      return res.status(409).json({
        message: 'This email is already registered.'
      });
    }

    const normalizedCode = clean(employeeCode).toUpperCase();

    if (
      normalizedCode &&
      await User.exists({
        manager: req.user._id,
        employeeCode: normalizedCode
      })
    ) {
      return res.status(409).json({
        message: 'That employee ID is already used in your team.'
      });
    }

    const employee = await User.create({
      name: clean(name),
      email: normalized,
      password,
      role: 'employee',
      manager: req.user._id,
      department: clean(department),
      jobTitle: clean(jobTitle),
      phone: clean(phone),
      status,
      employeeCode: normalizedCode || undefined
    });

    res.status(201).json({
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Update employee
r.patch('/:id', managerOnly, async (req, res, next) => {
  try {
    const employee = await User.findOne({
      _id: req.params.id,
      role: 'employee',
      manager: req.user._id
    });

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found in your team.'
      });
    }

    const msg = validateEmployee(req.body, false);

    if (msg) {
      return res.status(400).json({ message: msg });
    }

    const fields = [
      'name',
      'email',
      'department',
      'jobTitle',
      'phone',
      'status',
      'employeeCode'
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        employee[field] =
          field === 'email'
            ? clean(req.body[field]).toLowerCase()
            : field === 'employeeCode'
              ? clean(req.body[field]).toUpperCase()
              : clean(req.body[field]);
      }
    }

    if (req.body.email !== undefined && !emailOK(employee.email)) {
      return res.status(400).json({
        message: 'Enter a valid email address.'
      });
    }

    // Only change password when a non-empty password is supplied
    if (
      req.body.password !== undefined &&
      req.body.password !== ''
    ) {
      if (
        typeof req.body.password !== 'string' ||
        req.body.password.length < 8
      ) {
        return res.status(400).json({
          message: 'Password must contain at least 8 characters.'
        });
      }

      employee.password = req.body.password;
    }

    if (
      await User.exists({
        email: employee.email,
        _id: { $ne: employee._id }
      })
    ) {
      return res.status(409).json({
        message: 'This email is already registered.'
      });
    }

    if (employee.employeeCode) {
      const duplicateCode = await User.exists({
        manager: req.user._id,
        employeeCode: employee.employeeCode,
        _id: { $ne: employee._id }
      });

      if (duplicateCode) {
        return res.status(409).json({
          message: 'That employee ID is already used in your team.'
        });
      }
    }

    await employee.save();

    res.json({
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Delete employee
r.delete('/:id', managerOnly, async (req, res, next) => {
  try {
    const deleted = await User.findOneAndDelete({
      _id: req.params.id,
      role: 'employee',
      manager: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({
        message: 'Employee not found in your team.'
      });
    }

    res.json({
      message: 'Employee account deleted successfully.'
    });
  } catch (e) {
    next(e);
  }
});

export default r;
