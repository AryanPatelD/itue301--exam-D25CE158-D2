import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import authRoutes from './routes/authRoutes.js'
import hubRoutes from './routes/hubRoutes.js'
import parcelRoutes from './routes/parcelRoutes.js'
import connectDB from './config/db.js'
import { registerNotificationListener } from './listeners/notificationListener.js'
import errorHandler from './middleware/errorHandler.js'
import notFound from './middleware/notFound.js'
import requestLogger from './middleware/requestLogger.js'

const app = express()

app.use(requestLogger)
app.use(express.json())
app.use(cors())

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

app.use(notFound)
app.use(errorHandler)

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set before starting the API.')
  }

  await connectDB()
  registerNotificationListener()
  const port = process.env.PORT || 5000
  app.listen(port, () => {
    console.log(`SwiftParcel API listening on port ${port}`)
  })
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  startServer().catch((error) => {
    console.error('Unable to start SwiftParcel API:', error.message)
    process.exitCode = 1
  })
}

export default app
