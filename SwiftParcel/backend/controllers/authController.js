import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import Customer from '../models/Customer.js'
import asyncHandler from '../utils/asyncHandler.js'
import httpError from '../utils/httpError.js'

function publicCustomer(customer) {
  const result = customer.toObject()
  delete result.password
  result.id = result._id.toString()
  return result
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body ?? {}
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    typeof phone !== 'string' ||
    password.length < 8
  ) {
    throw httpError(
      400,
      'Name, email, phone, and a password of at least 8 characters are required.'
    )
  }

  const customer = await Customer.create({
    name,
    email,
    password,
    phone,
    role: 'customer'
  })

  return res.status(201).json({
    success: true,
    data: { customer: publicCustomer(customer) }
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError(400, 'Email and password are required.')
  }

  const customer = await Customer.findOne({
    email: email.trim().toLowerCase()
  }).select('+password')

  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    throw httpError(401, 'Invalid email or password.')
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  )

  return res.status(200).json({
    success: true,
    data: {
      customer: publicCustomer(customer),
      token
    }
  })
})
