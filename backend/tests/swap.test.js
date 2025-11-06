import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';
import Event, { EVENT_STATUS } from '../src/models/Event.js';
import SwapRequest, { REQUEST_STATUS } from '../src/models/SwapRequest.js';
import { issueToken } from '../src/middleware/auth.js';

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  await connectDB();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    SwapRequest.deleteMany({})
  ]);
});

async function createUser(name, email) {
  const passwordHash = await User.hashPassword('pass123');
  const user = await User.create({ name, email, passwordHash });
  const token = issueToken(user);
  return { user, token };
}

test('create swap-request happy path', async () => {
  const { user: a, token: tokenA } = await createUser('Alice', 'a@a.com');
  const { user: b } = await createUser('Bob', 'b@b.com');
  const aSlot = await Event.create({ title: 'A1', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: EVENT_STATUS.SWAPPABLE, owner: a._id });
  const bSlot = await Event.create({ title: 'B1', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: EVENT_STATUS.SWAPPABLE, owner: b._id });

  const res = await request(app)
    .post('/api/swap-request')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ mySlotId: aSlot._id.toString(), theirSlotId: bSlot._id.toString() });

  expect(res.status).toBe(201);
  const reqDoc = await SwapRequest.findById(res.body._id);
  expect(reqDoc).toBeTruthy();
});

test('reject swap resets statuses', async () => {
  const { user: a, token: tokenA } = await createUser('Alice', 'a@a.com');
  const { user: b, token: tokenB } = await createUser('Bob', 'b@b.com');
  const aSlot = await Event.create({ title: 'A1', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: EVENT_STATUS.SWAPPABLE, owner: a._id });
  const bSlot = await Event.create({ title: 'B1', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: EVENT_STATUS.SWAPPABLE, owner: b._id });

  const created = await request(app)
    .post('/api/swap-request')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ mySlotId: aSlot._id.toString(), theirSlotId: bSlot._id.toString() });

  const reqId = created.body._id;
  const rej = await request(app)
    .post(`/api/swap-response/${reqId}`)
    .set('Authorization', `Bearer ${tokenB}`)
    .send({ accept: false });
  expect(rej.status).toBe(200);

  const [ra, rb, sr] = await Promise.all([
    Event.findById(aSlot._id),
    Event.findById(bSlot._id),
    SwapRequest.findById(reqId)
  ]);
  expect(ra.status).toBe(EVENT_STATUS.SWAPPABLE);
  expect(rb.status).toBe(EVENT_STATUS.SWAPPABLE);
  expect(sr.status).toBe(REQUEST_STATUS.REJECTED);
});

test('accept swap exchanges owners and sets BUSY', async () => {
  const { user: a, token: tokenA } = await createUser('Alice', 'a@a.com');
  const { user: b, token: tokenB } = await createUser('Bob', 'b@b.com');
  const aSlot = await Event.create({ title: 'A1', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: EVENT_STATUS.SWAPPABLE, owner: a._id });
  const bSlot = await Event.create({ title: 'B1', startTime: new Date(), endTime: new Date(Date.now()+3600000), status: EVENT_STATUS.SWAPPABLE, owner: b._id });

  const created = await request(app)
    .post('/api/swap-request')
    .set('Authorization', `Bearer ${tokenA}`)
    .send({ mySlotId: aSlot._id.toString(), theirSlotId: bSlot._id.toString() });

  const reqId = created.body._id;
  const acc = await request(app)
    .post(`/api/swap-response/${reqId}`)
    .set('Authorization', `Bearer ${tokenB}`)
    .send({ accept: true });
  expect(acc.status).toBe(200);

  const [ra, rb, sr] = await Promise.all([
    Event.findById(aSlot._id),
    Event.findById(bSlot._id),
    SwapRequest.findById(reqId)
  ]);
  expect(String(ra.owner)).toBe(String(b._id));
  expect(String(rb.owner)).toBe(String(a._id));
  expect(ra.status).toBe(EVENT_STATUS.BUSY);
  expect(rb.status).toBe(EVENT_STATUS.BUSY);
  expect(sr.status).toBe(REQUEST_STATUS.ACCEPTED);
});


