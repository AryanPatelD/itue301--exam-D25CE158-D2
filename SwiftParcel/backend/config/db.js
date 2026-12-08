import mongoose from 'mongoose'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'

export default async function connectDB() {
  const mongoUri = process.env.MONGO_URI
  if (!mongoUri) {
    throw new Error('MONGO_URI must be set before connecting to MongoDB.')
  }

  try {
    await mongoose.connect(mongoUri)
    await Promise.all([Customer.init(), Hub.init(), Parcel.init()])
    console.log('Connected to MongoDB')
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`, {
      cause: error
    })
  }
}
