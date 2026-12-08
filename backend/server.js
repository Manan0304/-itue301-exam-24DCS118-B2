require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('./listeners/notificationListener');
const requestLogger = require('./middleware/requestLogger');
const app = express();

app.use(cors());
app.use(requestLogger);
app.use(express.json());
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (error?.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(error.errors).map(item => item.message) });
  if (error?.code === 11000) return res.status(409).json({ success: false, message: 'Duplicate value', errors: [Object.keys(error.keyValue || {})[0] || 'Duplicate field'] });
  if (error?.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ObjectId' });
  console.error(error);
  res.status(error.status || 500).json({ success: false, message: error.message || 'Internal server error' });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  app.listen(process.env.PORT || 5000, () => console.log(`SwiftParcel API running on port ${process.env.PORT || 5000}`));
}
start().catch(error => { console.error('Failed to start server:', error.message); process.exit(1); });
