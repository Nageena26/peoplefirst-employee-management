
import 'dotenv/config';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

async function createAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password || password.length < 12) {
    throw new Error(
      'Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD. Password must be at least 12 characters.'
    );
  }

  await connectDB();

  const existing = await User.findOne({ email });

  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  let employeeCode;

  do {
    employeeCode = `PF${crypto.randomInt(100000, 1000000)}`;
  } while (await User.exists({ employeeCode }));

  const admin = await User.create({
    name,
    email,
    password,
    role: 'admin',
    employeeCode,
    department: 'Administration',
    jobTitle: 'Administrator',
    status: 'Active',
    manager: null,
    mustChangePassword: false
  });

  console.log('Initial Admin account created successfully.');
  console.log(`Email: ${admin.email}`);
  console.log(`Employee ID: ${admin.employeeCode}`);
}

try {
  await createAdmin();
} catch (error) {
  console.error('Admin setup failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
