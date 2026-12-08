import { parcelEvents } from '../events/parcelEvents.js';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
  try {
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] Sending SMS for ${trackingId} (${destinationCity}) to ${customerEmail}`
    );

    // Simulate 2-second external SMS gateway delay without blocking HTTP 201 response
    await delay(2000);

    console.log(
      `[NOTIFY] done [${new Date().toISOString()}] SMS delivered for ${trackingId}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error [${new Date().toISOString()}]`, err.message);
  }
});
