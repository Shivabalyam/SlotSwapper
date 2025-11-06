import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const port = process.env.PORT || 4000;

async function start() {
  try {
    await connectDB();
    app.listen(port, () => console.log(`Backend running on :${port}`));
  } catch (err) {
    console.error('Failed to start server', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

start();


