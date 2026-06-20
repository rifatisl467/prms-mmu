const mongoose = require('mongoose');
require('dotenv').config();

const Admin = require('./models/admin');

const admins = [
  { username: 'exrora_admin', password: 'exrora2026', society: 'Exrora' },
  { username: 'ugc_admin', password: 'ugc2026', society: 'UGC' },
  { username: 'emerald_admin', password: 'emerald2026', society: 'Emerald' },
  { username: 'tower_admin', password: 'tower2026', society: 'Tower' },
  { username: 'zelore_admin', password: 'zelore2026', society: 'Zelore' }
];

const seedAdmins = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  await Admin.deleteMany({});

  for (const admin of admins) {
    await Admin.create({
      username: admin.username,
      password: admin.password,
      society: admin.society
    });
    console.log(`Created admin: ${admin.username}`);
  }

  console.log('All admins seeded!');
  process.exit();
};

seedAdmins();