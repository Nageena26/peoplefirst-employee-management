
import { Router } from 'express';
import User from '../models/User.js';
import {
  protect,
  managerOnly,
  passwordChangeRequired
} from '../middleware/auth.js';

const r = Router();

r.use(protect, passwordChangeRequired);

// Employee's own profile, including reporting manager.
r.get('/', async (req, res, next) => {
  try {
    if (req.user.role === 'employee') {
      const employee = await User.findById(req.user._id)
        .populate('manager', 'name employeeCode email jobTitle department');

      return res.json({
        employees: employee ? [employee.toSafeObject()] : []
      });
    }

    if (req.user.role === 'admin') {
      return res.status(403).json({
        message: 'Use the Admin organisation management API.'
      });
    }

    if (req.user.role !== 'manager') {
      return res.status(403).json({ message: 'Access denied.' });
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

// List available employees for a manager to add.
r.get('/available', managerOnly, async (req, res, next) => {
  try {
    const employees = await User.find({
      role: 'employee',
      status: 'Active',
      manager: null
    }).sort({ name: 1 });

    res.json({ employees });
  } catch (e) {
    next(e);
  }
});

// Manager dashboard statistics.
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

// Add an available employee to this manager's team.
r.post('/:id/assign', managerOnly, async (req, res, next) => {
  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: 'employee',
        status: 'Active',
        manager: null
      },
      { $set: { manager: req.user._id } },
      { new: true }
    );

    if (!employee) {
      return res.status(409).json({
        message: 'Employee is unavailable, inactive, or already assigned.'
      });
    }

    res.json({
      message: 'Employee added to your team successfully.',
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

// Remove an employee from this manager's team.
r.delete('/:id', managerOnly, async (req, res, next) => {
  try {
    const employee = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: 'employee',
        manager: req.user._id
      },
      { $set: { manager: null } },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found in your team.'
      });
    }

    res.json({
      message: 'Employee removed from your team. The account remains active.',
      employee: employee.toSafeObject()
    });
  } catch (e) {
    next(e);
  }
});

export default r;
