require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');
const Parcel = require('./models/Parcel');

const demoParcels = [
  { trackingId: 'SPDEMOABC01', destinationCity: 'Vadodara', weightKg: 1.2, serviceType: 'standard', status: 'booked' },
  { trackingId: 'SPDEMOABC02', destinationCity: 'Mumbai', weightKg: 2, serviceType: 'express', status: 'in-transit' },
  { trackingId: 'SPDEMOABC03', destinationCity: 'Jaipur', weightKg: 3.5, serviceType: 'standard', status: 'out-for-delivery' },
  { trackingId: 'SPDEMOABC04', destinationCity: 'Pune', weightKg: 1.5, serviceType: 'express', status: 'delivered' },
  { trackingId: 'SPDEMOABC05', destinationCity: 'Nashik', weightKg: 0.8, serviceType: 'standard', status: 'cancelled' }
];

async function seedDemoParcels() {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await bcrypt.hash('Abc@123', 10);
  const customer = await Customer.findOneAndUpdate(
    { email: 'abc@swiftparcel.com' },
    { $setOnInsert: { name: 'ABC Demo', email: 'abc@swiftparcel.com', password, role: 'customer' } },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
  );
  const hub = await Hub.findOne({ isOperational: true }).sort({ createdAt: 1 });
  if (!hub) throw new Error('No operational hub found. Run npm run seed first.');

  for (const demoParcel of demoParcels) {
    const charge = Math.round((50 + 20 * demoParcel.weightKg) * (demoParcel.serviceType === 'express' ? 1.5 : 1));
    await Parcel.updateOne(
      { trackingId: demoParcel.trackingId },
      {
        $setOnInsert: {
          ...demoParcel,
          charge,
          customerId: customer._id,
          originHubId: hub._id
        }
      },
      { upsert: true }
    );
  }

  console.log(`Seeded demo parcels for ${customer.email} (all five parcel statuses).`);
}

seedDemoParcels()
  .catch(error => {
    console.error('Failed to seed demo parcels:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
