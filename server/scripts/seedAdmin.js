// server/scripts/seedAdmin.js
//
// Admin user banata hai (ya maujooda user ko admin banata hai).
// Register form se hamesha normal "user" hi banta hai, isliye admin yahin se banta hai.
//
// Chalane ka tarika (server/ folder se):
//   node scripts/seedAdmin.js admin@example.com Admin12345 "Admin Name"

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { env } = require('../config/env');
const User = require('../models/User');

const PASSWORD_SALT_ROUNDS = 12; // authService ke saath same rakho
const MIN_PASSWORD_LENGTH = 8;

async function seedAdmin() {
  const [, , emailArg, password, nameArg = 'Admin'] = process.argv;

  if (!emailArg || !password) {
    console.error('Usage: node scripts/seedAdmin.js <email> <password> [name]');
    process.exit(1);
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`);
    process.exit(1);
  }

  const email = emailArg.trim().toLowerCase();

  await mongoose.connect(env.mongoUri);

  const existing = await User.findOne({ email });

  if (existing) {
    // User pehle se hai: sirf role admin karo, password waisa hi rehne do
    existing.role = 'admin';
    await existing.save();
    console.log(`Existing user ${email} is now an admin`);
  } else {
    const passwordHash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
    await User.create({ name: nameArg.trim(), email, passwordHash, role: 'admin' });
    console.log(`Admin ${email} created`);
  }

  await mongoose.disconnect();
}

seedAdmin().catch(async (error) => {
  console.error('Could not create admin:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});