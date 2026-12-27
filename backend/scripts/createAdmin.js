import { createInterface } from 'node:readline/promises';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import User from '../src/models/User.js';

const input = createInterface({ input: process.stdin, output: process.stdout });
const email = (await input.question('Admin email: ')).trim().toLowerCase();
const password = await input.question('Admin password (12+ characters): ');
input.close();

if (!email.includes('@') || password.length < 12 || Buffer.byteLength(password) > 72) {
  console.log('Enter a valid email and a password of 12 to 72 characters.');
  process.exit(1);
}

await connectDatabase();

if (await User.exists({ email })) {
  console.log('That email is already used. Choose another.');
} else {
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name: 'Admin', email, passwordHash, phone: '0000000000', role: 'admin' });
  console.log('Admin created');
}

await mongoose.disconnect();