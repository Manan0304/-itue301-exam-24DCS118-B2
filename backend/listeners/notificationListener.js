const parcelEvents = require('../events/parcelEvents');
parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, customerEmail }) => {
  console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
  setTimeout(() => {
    try {
      console.log(`[NOTIFY] done ${new Date().toISOString()} ${trackingId} -> ${customerEmail} (${destinationCity})`);
    } catch (error) {
      console.error('[NOTIFY] listener error', error.message);
    }
  }, 2000);
});
