import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import app from '../src/app.js';
import User from '../src/models/User.js';
import NgoProfile from '../src/models/NgoProfile.js';
import Donation from '../src/models/Donation.js';
import Claim from '../src/models/Claim.js';
import Notification from '../src/models/Notification.js';
import { pickupCode } from '../src/utils/pickupCode.js';

process.env.JWT_SECRET = 'test-only-secret';
let database, server, base;

before(async () => {
  database = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(database.getUri());
  await Promise.all([User, NgoProfile, Donation, Claim, Notification].map((m) => m.init()));
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await database?.stop();
});

async function makeUser(role, name) {
  const user = await User.create({ name, role, email: `${name}@test.local`, passwordHash: 'x', phone: '0000000000' });
  if (role === 'ngo') {
    await NgoProfile.create({ user: user._id, organizationName: name, registrationNumber: '1', verificationStatus: 'verified' });
  }
  return { user, cookie: `token=${jwt.sign({ sub: user.id }, process.env.JWT_SECRET)}` };
}

const makeFood = (donor, hours = 2) =>
  Donation.create({ donor: donor.user._id, foodName: 'Rice', estimatedKg: 2, pickupDeadline: new Date(Date.now() + hours * 3600000) });

const call = (who, method, path, body) =>
  fetch(base + path, {
    method,
    headers: { cookie: who.cookie, 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  });

test('only one NGO can claim, and pickup needs the right code', async () => {
  const donor = await makeUser('donor', 'donor1');
  const ngos = [await makeUser('ngo', 'ngo1'), await makeUser('ngo', 'ngo2')];
  const food = await makeFood(donor);

  const results = await Promise.all(ngos.map((n) => call(n, 'POST', `/claims/donations/${food.id}`)));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);

  const winner = ngos[results.findIndex((r) => r.status === 201)];
  const claim = await Claim.findOne({ donation: food._id });
  const step = async (action, body) => (await call(winner, 'PATCH', `/claims/${claim.id}/${action}`, body)).status;

  assert.equal(await step('complete'), 409);
  assert.equal(await step('pickup', { code: 'WRONG123' }), 400);
  assert.equal(await step('pickup', { code: pickupCode(claim.id) }), 200);
  assert.equal(await step('complete'), 200);
  assert.equal((await Donation.findById(food.id)).status, 'completed');
});

test('expired food, wrong roles and suspended users are blocked', async () => {
  const donor = await makeUser('donor', 'donor2');
  const ngo = await makeUser('ngo', 'ngo3');
  const old = await makeFood(donor, -1);

  assert.equal((await call(ngo, 'POST', `/claims/donations/${old.id}`)).status, 409);
  assert.equal((await call(donor, 'GET', '/claims/available')).status, 403);
  assert.equal((await call(ngo, 'GET', '/admin/users')).status, 403);

  await User.updateOne({ _id: ngo.user._id }, { accountStatus: 'suspended' });
  assert.equal((await call(ngo, 'GET', '/claims/available')).status, 401);
});