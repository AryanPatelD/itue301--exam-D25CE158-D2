import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import Hub from '../models/Hub.js'
import Parcel from '../models/Parcel.js'
import asyncHandler from '../utils/asyncHandler.js'
import httpError from '../utils/httpError.js'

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
    throw httpError(404, 'Origin hub not found.')
  }
  if (!originHub.isOperational) {
    throw httpError(400, 'The selected origin hub is not operational.')
  }

  const standardCharge = 50 + 20 * weightKg
  const charge = Math.round(
    serviceType === 'express' ? standardCharge * 1.5 : standardCharge
  )

  const parcel = await Parcel.create({
    trackingId: `SP-${randomUUID().toUpperCase()}`,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge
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
    throw httpError(409, 'Only booked parcels can be cancelled.')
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
  const validStatuses = [
    'booked',
    'in-transit',
    'out-for-delivery',
    'delivered',
    'cancelled'
  ]
  if (!validStatuses.includes(req.body?.status)) {
    throw httpError(400, 'A valid parcel status is required.')
  }

  const nextStatusByCurrentStatus = {
    booked: 'in-transit',
    'in-transit': 'out-for-delivery',
    'out-for-delivery': 'delivered'
  }
  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    throw httpError(404, 'Parcel not found.')
  }

  const nextStatus = nextStatusByCurrentStatus[parcel.status]
  if (req.body?.status !== nextStatus) {
    throw httpError(
      409,
      `Parcel status must advance to ${nextStatus ?? 'no further status'}.`
    )
  }

  parcel.status = nextStatus
  await parcel.save()
  await parcel.populate('originHubId', 'name city')

  return res.status(200).json({
    success: true,
    data: { parcel }
  })
})
