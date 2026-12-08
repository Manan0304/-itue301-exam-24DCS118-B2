module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;
  if (!destinationCity || !String(destinationCity).trim()) return res.status(400).json({ success: false, message: 'destinationCity is required' });
  if (typeof weightKg !== 'number' || weightKg < 0.1 || weightKg > 30) return res.status(400).json({ success: false, message: 'weightKg must be a number from 0.1 to 30' });
  if (!['standard', 'express'].includes(serviceType)) return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  next();
};
