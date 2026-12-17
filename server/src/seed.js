import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import { connectDB } from './config/db.js';

await connectDB();

let m = await User.findOne({ email: 'manager@peoplefirst.demo' });

if (!m)
  m = await User.create({
    name: 'Alex Morgan',
    email: 'manager@peoplefirst.demo',
    password: 'Manager123!',
    role: 'manager'
  });

for (const p of [
  {
    name: 'Jordan Lee',
    email: 'jordan@peoplefirst.demo',
    password: 'Employee123!',
    department: 'Engineering',
    jobTitle: 'Frontend Developer',
    employeeCode: 'PF-1001',
    status: 'Active'
  },
  {
    name: 'Taylor Smith',
    email: 'taylor@peoplefirst.demo',
    password: 'Employee123!',
    department: 'Design',
    jobTitle: 'Product Designer',
    employeeCode: 'PF-1002',
    status: 'On Leave'
  },
  {
    name: 'Casey Patel',
    email: 'casey@peoplefirst.demo',
    password: 'Employee123!',
    department: 'Operations',
    jobTitle: 'Operations Associate',
    employeeCode: 'PF-1003',
    status: 'Active'
  }
])
  if (!await User.exists({ email: p.email }))
    await User.create({ ...p, role: 'employee', manager: m._id });

console.log('Demo data ready. manager@peoplefirst.demo / Manager123!');

await mongoose.disconnect();