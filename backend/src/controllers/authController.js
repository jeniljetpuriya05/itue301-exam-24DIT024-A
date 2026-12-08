import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Customer } from '../models/Customer.js';

function sanitizeCustomer(doc) {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    role: doc.role,
  };
}

/**
 * POST /api/v1/auth/register
 * Public: registers a new customer (role is always forced to 'customer').
 */
export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'name, email, password, and phone are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await Customer.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    // Explicitly ignore any role sent by client; always register as 'customer'
    const customer = await Customer.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: String(phone).trim(),
      role: 'customer',
    });

    return res.status(201).json({
      success: true,
      customer: sanitizeCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/v1/auth/login
 * Public: verifies email & password and issues a 1h JWT containing { id, role }.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const customer = await Customer.findOne({ email: normalizedEmail }).select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const secret = process.env.JWT_SECRET || 'swiftparcel_exam_secret_2026';
    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      secret,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      token,
      role: customer.role,
      customer: sanitizeCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
}
