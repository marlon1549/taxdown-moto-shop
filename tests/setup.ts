import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env' });

jest.setTimeout(30000);

beforeAll(async () => {
  if (mongoose.connection.readyState === 0 && process.env.MONGODB_URI) {
    await mongoose.connect(process.env.MONGODB_URI);
  }
});

beforeEach(async () => {
  try {
    await mongoose.connection.collection('users').deleteMany({});
    await mongoose.connection.collection('customers').deleteMany({});
  } catch (e) {

  }
});

afterAll(async () => {
  await mongoose.disconnect();
});