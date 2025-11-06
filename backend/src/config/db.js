import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/slotswapper';
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { dbName: 'slotswapper' });
  return mongoose.connection;
}


