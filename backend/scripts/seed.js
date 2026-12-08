// Creates or refreshes the reviewer account described by SEED_REVIEWER_* variables.
// Safe to run repeatedly; it never deletes data.
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const { MONGO_URI, SEED_REVIEWER_EMAIL, SEED_REVIEWER_PASSWORD, SEED_REVIEWER_NAME } = process.env;

const seed = async () => {
  if (!SEED_REVIEWER_EMAIL || !SEED_REVIEWER_PASSWORD || !SEED_REVIEWER_NAME) {
    throw new Error('Set SEED_REVIEWER_EMAIL, SEED_REVIEWER_PASSWORD and SEED_REVIEWER_NAME');
  }
  if (SEED_REVIEWER_PASSWORD.length < 6) {
    throw new Error('SEED_REVIEWER_PASSWORD must be at least 6 characters');
  }

  await mongoose.connect(MONGO_URI);
  await User.init(); // make sure the unique email index exists

  const email = SEED_REVIEWER_EMAIL.trim().toLowerCase();
  const user = (await User.findOne({ email })) ?? new User({ email, role: 'REVIEWER' });
  if (user.role !== 'REVIEWER') {
    throw new Error(`${email} already belongs to a ${user.role} account; it was not changed`);
  }

  // save() rather than an update query, so the password hashing hook runs.
  user.set({ name: SEED_REVIEWER_NAME, password: SEED_REVIEWER_PASSWORD, isActive: true });
  await user.save();
  console.log(email);
};

try {
  await seed();
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
