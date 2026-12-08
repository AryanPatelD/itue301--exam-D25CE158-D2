import parcelEvents from '../events/parcelEvents.js'

const NOTIFICATION_DELAY_MS = 2000
let listenerRegistered = false

async function simulateSms({
  trackingId,
  destinationCity,
  customerEmail
} = {}) {
  if (!trackingId || !destinationCity || !customerEmail) {
    throw new Error('Parcel notification is missing required details.')
  }

  console.log(
    `[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destinationCity=${destinationCity}`
  )

  await new Promise((resolve) => setTimeout(resolve, NOTIFICATION_DELAY_MS))

  console.log(
    `[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`
  )
}

export function registerNotificationListener() {
  if (listenerRegistered) {
    return
  }

  listenerRegistered = true
  parcelEvents.on('parcel-booked', (event) => {
    simulateSms(event).catch((error) => {
      console.error(
        `[NOTIFY] error ${new Date().toISOString()}: ${error.message}`
      )
    })
  })
}
