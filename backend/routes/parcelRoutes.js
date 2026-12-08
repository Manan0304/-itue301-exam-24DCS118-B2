const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer', 'agent', 'admin'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const hub = await Hub.findById(originHubId);
    if (!hub) return res.status(400).json({ success: false, message: 'Origin hub does not exist' });
    if (!hub.isOperational) return res.status(400).json({ success: false, message: 'Origin hub is not operational' });
    let charge = 50 + 20 * weightKg;
    if (serviceType === 'express') charge *= 1.5;
    charge = Math.round(charge);
    const trackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const parcel = await Parcel.create({ trackingId, customerId: req.user.id, originHubId, destinationCity, weightKg, serviceType, charge, status: 'booked' });
    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', { trackingId, destinationCity, customerEmail: customer?.email || '' });
    res.status(201).json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.get('/my', authGuard, authorize('customer', 'agent', 'admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).populate('originHubId', 'name city').sort({ createdAt: -1 });
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', authGuard, authorize('customer', 'agent', 'admin'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.customerId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You can cancel only your own parcel' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(req.body.status);
    if (nextIndex !== currentIndex + 1) return res.status(400).json({ success: false, message: 'Status can only move forward one step in the delivery flow' });
    parcel.status = req.body.status;
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});
module.exports = router;
