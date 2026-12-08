// Usage: npm run seed
// Seeds 4 hubs (one non-operational) and one agent account (agent@swiftparcel.com / agent123)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Vadodara Central Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Ahmedabad Main Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Sorting Hub', city: 'Surat', pincode: '395003', isOperational: true },
    { name: 'Rajkot Depot (Closed)', city: 'Rajkot', pincode: '360001', isOperational: false },
  ]);

  // role set directly in DB - register endpoint always creates customers
  await Customer.deleteOne({ email: 'agent@swiftparcel.com' });
  await Customer.create({
    name: 'Demo Agent',
    email: 'agent@swiftparcel.com',
    password: await bcrypt.hash('agent123', 10),
    phone: '9000000000',
    role: 'agent',
  });

  console.log('Seeded hubs and agent account');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
