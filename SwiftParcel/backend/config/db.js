import mongoose from 'mongoose'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'

export default async function connectDB() {
  const mongoUri =
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel'
  await mongoose.connect(mongoUri)
  await Promise.all([Customer.init(), Hub.init(), Parcel.init()])
  console.log('Connected to MongoDB')
}
