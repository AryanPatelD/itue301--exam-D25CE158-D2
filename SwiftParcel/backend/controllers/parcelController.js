import { randomInt } from 'node:crypto'
import mongoose from 'mongoose'
import Customer from '../models/Customer.js'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'
import parcelEvents from '../events/parcelEvents.js'
import asyncHandler from '../utils/asyncHandler.js'
import httpError from '../utils/httpError.js'

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']

function validateParcelId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw httpError(400, 'Parcel ID is invalid.')
  }
}

function populatedParcelQuery(query) {
  return query.populate('originHubId', 'name city')
}

export const createParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body
  if (!mongoose.isValidObjectId(originHubId)) {
    throw httpError(400, 'originHubId is invalid.')
  }

  const originHub = await Hub.findById(originHubId)
  if (!originHub) {
    throw httpError(400, 'Origin hub does not exist.')
  }
  if (!originHub.isOperational) {
    throw httpError(400, 'The selected origin hub is not operational.')
  }

  const customer = await Customer.findById(req.user.id).select('email')
  if (!customer) {
    throw httpError(401, 'Authenticated customer was not found.')
  }

  const standardCharge = 50 + 20 * weightKg
  const charge = Math.round(
    serviceType === 'express' ? standardCharge * 1.5 : standardCharge
  )

  const parcel = await Parcel.create({
    trackingId: `SP${Date.now()}${randomInt(100000, 1000000)}`,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge
  })
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email
  })
  await parcel.populate('originHubId', 'name city')

  return res.status(201).json({
    success: true,
    data: { parcel }
  })
})

export const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await populatedParcelQuery(
    Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 })
  )

  return res.status(200).json({
    success: true,
    data: { parcels }
  })
})

export const cancelParcel = asyncHandler(async (req, res) => {
  validateParcelId(req.params.id)
  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    throw httpError(404, 'Parcel not found.')
  }
  if (parcel.customerId.toString() !== req.user.id) {
    throw httpError(403, 'You can only cancel your own parcels.')
  }
  if (parcel.status !== 'booked') {
    throw httpError(400, 'Only booked parcels can be cancelled.')
  }

  parcel.status = 'cancelled'
  await parcel.save()
  await parcel.populate('originHubId', 'name city')

  return res.status(200).json({
    success: true,
    data: { parcel }
  })
})

export const updateParcelStatus = asyncHandler(async (req, res) => {
  validateParcelId(req.params.id)
  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    throw httpError(404, 'Parcel not found.')
  }

  const currentIndex = FLOW.indexOf(parcel.status)
  const newIndex = FLOW.indexOf(req.body?.status)
  if (currentIndex < 0 || newIndex !== currentIndex + 1) {
    throw httpError(400, 'Parcel status must advance exactly one step.')
  }

  parcel.status = FLOW[newIndex]
  await parcel.save()
  await parcel.populate('originHubId', 'name city')

  return res.status(200).json({
    success: true,
    data: { parcel }
  })
})
