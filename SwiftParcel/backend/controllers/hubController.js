import mongoose from 'mongoose'
import Hub from '../models/Hub.js'
import asyncHandler from '../utils/asyncHandler.js'
import httpError from '../utils/httpError.js'

export const getHubs = asyncHandler(async (req, res) => {
  const hubs = await Hub.find().sort({ name: 1 })
  return res.status(200).json({
    success: true,
    data: { hubs }
  })
})

export const updateHub = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw httpError(400, 'Hub ID is invalid.')
  }

  const allowedFields = ['name', 'city', 'pincode', 'isOperational']
  const updates = Object.fromEntries(
    Object.entries(req.body ?? {}).filter(([key]) => allowedFields.includes(key))
  )

  if (Object.keys(updates).length === 0) {
    throw httpError(400, 'Provide at least one valid hub field to update.')
  }

  const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  })

  if (!hub) {
    throw httpError(404, 'Hub not found.')
  }

  return res.status(200).json({
    success: true,
    data: { hub }
  })
})
