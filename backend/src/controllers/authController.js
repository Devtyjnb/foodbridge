import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import NgoProfile from '../models/NgoProfile.js';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
};

// Used so a wrong email takes as long to check as a wrong password
const dummyHash = await bcrypt.hash('not-a-real-password', 12);

function setToken(res, user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

async function toPublicUser(user) {
  const profile = user.role === 'ngo' ? await NgoProfile.findOne({ user: user._id }) : null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    verificationStatus: profile?.verificationStatus,
  };
}

export async function register(req, res) {
  const { password, organizationName, registrationNumber, ...details } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  let user;

  // Both records are saved, or neither is
  await mongoose.connection.transaction(async (session) => {
    [user] = await User.create([{ ...details, passwordHash }], { session });

    if (user.role === 'ngo') {
      await NgoProfile.create([{ user: user._id, organizationName, registrationNumber }], { session });
    }
  });

  setToken(res, user);
  res.status(201).json({ user: await toPublicUser(user) });
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
  const matches = await bcrypt.compare(req.body.password, user?.passwordHash ?? dummyHash);

  if (!user || !matches) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  if (user.accountStatus !== 'active') {
    return res.status(403).json({ message: 'This account is suspended' });
  }

  setToken(res, user);
  res.json({ user: await toPublicUser(user) });
}

export function logout(req, res) {
  res.clearCookie('token', cookieOptions);
  res.json({ message: 'Logged out' });
}

export async function getMe(req, res) {
  res.json({ user: await toPublicUser(req.user) });
}

export async function updateMe(req, res) {
  const user = await User.findByIdAndUpdate(req.user._id, req.body, { returnDocument: 'after' });
  res.json({ user: await toPublicUser(user) });
}