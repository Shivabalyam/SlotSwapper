import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Event, { EVENT_STATUS } from '../models/Event.js';

dotenv.config();

async function run() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Event.deleteMany({})]);

  const [u1, u2, u3] = await Promise.all([
    (async () => {
      const passwordHash = await User.hashPassword('pass123');
      return User.create({ name: 'Alice', email: 'alice@example.com', passwordHash });
    })(),
    (async () => {
      const passwordHash = await User.hashPassword('pass123');
      return User.create({ name: 'Bob', email: 'bob@example.com', passwordHash });
    })(),
    (async () => {
      const passwordHash = await User.hashPassword('pass123');
      return User.create({ name: 'Cara', email: 'cara@example.com', passwordHash });
    })()
  ]);

  const now = new Date();
  function addHours(date, h) { return new Date(date.getTime() + h * 3600 * 1000); }

  await Event.insertMany([
    { title: 'A1', startTime: now, endTime: addHours(now, 1), status: EVENT_STATUS.SWAPPABLE, owner: u1._id },
    { title: 'A2', startTime: addHours(now, 2), endTime: addHours(now, 3), status: EVENT_STATUS.BUSY, owner: u1._id },
    { title: 'B1', startTime: addHours(now, 1), endTime: addHours(now, 2), status: EVENT_STATUS.SWAPPABLE, owner: u2._id },
    { title: 'B2', startTime: addHours(now, 3), endTime: addHours(now, 4), status: EVENT_STATUS.BUSY, owner: u2._id },
    { title: 'C1', startTime: addHours(now, 2), endTime: addHours(now, 3), status: EVENT_STATUS.SWAPPABLE, owner: u3._id }
  ]);

  console.log('Seeded: users(3), events(5)');
  await mongoose.disconnect();
}

run().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});


