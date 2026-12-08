const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates an SMS notification taking 2 seconds. Errors are caught so the server never crashes.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start  ${new Date().toISOString()} - SMS for ${trackingId} (${destinationCity}) to ${email}`);
    await delay(2000);
    console.log(`[NOTIFY] done   ${new Date().toISOString()} - SMS sent for ${trackingId}`);
  } catch (err) {
    console.error('[NOTIFY] failed:', err.message);
  }
});
