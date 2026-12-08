require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Riverside Hub', city: 'Surat', pincode: '395001', isOperational: true },
    { name: 'Rajkot West Hub', city: 'Rajkot', pincode: '360001', isOperational: false }
  ]);
  const agent = await Customer.findOne({ email: 'agent@swiftparcel.com' });
  if (!agent) await Customer.create({ name: 'Swift Agent', email: 'agent@swiftparcel.com', password: await bcrypt.hash('Agent@123', 10), phone: '9876543210', role: 'agent' });
  console.log('Seeded 3 hubs and agent@swiftparcel.com');
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error); process.exit(1); });
