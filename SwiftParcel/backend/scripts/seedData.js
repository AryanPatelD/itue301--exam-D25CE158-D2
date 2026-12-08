import 'dotenv/config'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'

const sampleHubs = [
  { name: 'Mumbai Central', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'New Delhi Hub', city: 'New Delhi', pincode: '110001', isOperational: true },
  { name: 'Jaipur Hub', city: 'Jaipur', pincode: '302001', isOperational: false }
]

async function seedData() {
  await connectDB()

  for (const hub of sampleHubs) {
    await Hub.updateOne(
      { pincode: hub.pincode },
      { $set: hub },
      { upsert: true, runValidators: true }
    )
  }

  const agentEmail = process.env.SEED_AGENT_EMAIL?.trim().toLowerCase()
  const agentPassword = process.env.SEED_AGENT_PASSWORD
  if (Boolean(agentEmail) !== Boolean(agentPassword)) {
    throw new Error('Set both SEED_AGENT_EMAIL and SEED_AGENT_PASSWORD to seed an agent.')
  }

  if (agentEmail && agentPassword) {
    const agent = await Customer.findOne({ email: agentEmail }).select('+password')
    if (agent) {
      agent.name = 'SwiftParcel Agent'
      agent.phone = process.env.SEED_AGENT_PHONE || '9990000000'
      agent.password = agentPassword
      agent.role = 'agent'
      await agent.save()
    } else {
      await Customer.create({
        name: 'SwiftParcel Agent',
        email: agentEmail,
        password: agentPassword,
        phone: process.env.SEED_AGENT_PHONE || '9990000000',
        role: 'agent'
      })
    }
  }

  console.log(`Seeded ${sampleHubs.length} hubs.`)
  if (agentEmail) {
    console.log(`Seeded agent account: ${agentEmail}`)
  }
}

seedData()
  .catch((error) => {
    console.error('Unable to seed SwiftParcel data:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
