import mongoose from 'mongoose';

export async function connectDb(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is missing in backend/.env');
  }
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });
  console.log('MongoDB connected successfully');
}
