import bcrypt from 'bcrypt';
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import { Customer } from './models/Customer.js';
import { Hub } from './models/Hub.js';

const SEED_HUBS = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Surat Diamond City Hub', city: 'Surat', pincode: '395003', isOperational: true },
  { name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Rajkot Saurashtra Hub', city: 'Rajkot', pincode: '360001', isOperational: false },
  { name: 'Anand Charotar Hub', city: 'Anand', pincode: '388001', isOperational: true },
];

async function runSeed() {
  await connectDatabase();

  for (const hubData of SEED_HUBS) {
    await Hub.updateOne({ name: hubData.name }, { $set: hubData }, { upsert: true });
  }

  const defaultPassword = await bcrypt.hash('swift@123', 10);

  await Customer.updateOne(
    { email: 'aarav.patel@swiftparcel.in' },
    {
      $setOnInsert: {
        name: 'Aarav Patel',
        email: 'aarav.patel@swiftparcel.in',
        password: defaultPassword,
        phone: '9825011223',
        role: 'customer',
      },
    },
    { upsert: true }
  );

  // Agent account seeded directly in MongoDB (register endpoint always forces role: 'customer')
  await Customer.updateOne(
    { email: 'rohan.agent@swiftparcel.in' },
    {
      $setOnInsert: {
        name: 'Rohan Desai',
        email: 'rohan.agent@swiftparcel.in',
        password: defaultPassword,
        phone: '9825044556',
        role: 'agent',
      },
    },
    { upsert: true }
  );

  console.log('Seed completed: 5 hubs (1 non-operational), 1 customer, and 1 agent ensured.');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
