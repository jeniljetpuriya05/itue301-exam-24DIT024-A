import mongoose from 'mongoose';
import { Hub } from '../models/Hub.js';
import { Parcel } from '../models/Parcel.js';
import { calculateParcelCharge } from '../utils/pricing.js';

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

async function generateUniqueTrackingId() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SP-${year}-${suffix}`;
    const exists = await Parcel.exists({ trackingId: candidate });
    if (!exists) return candidate;
  }
  return `SP-${year}-${Date.now().toString().slice(-6)}`;
}

async function findParcelByIdOrTracking(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    return Parcel.findById(idParam);
  }
  return Parcel.findOne({ trackingId: idParam });
}

/**
 * POST /api/v1/parcels
 * Customer only: creates a new parcel booking with server-computed charge.
 */
export async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub not found.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.',
      });
    }

    const numericWeight = Number(weightKg);
    const charge = calculateParcelCharge(numericWeight, serviceType);
    const trackingId = await generateUniqueTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/v1/parcels/my
 * Customer only: lists parcels belonging to the authenticated customer.
 */
export async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city pincode')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Owner only: cancels a booked parcel; returns 403 if requester is not the owner.
 */
export async function cancelParcel(req, res, next) {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in '${parcel.status}' status.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent only: advances parcel to the next delivery status (or specified allowed status).
 */
export async function updateParcelStatus(req, res, next) {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const requestedStatus = req.body?.status;
    const nextStatus = requestedStatus || NEXT_STATUS_MAP[parcel.status];

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Parcel is already '${parcel.status}' and has no next status.`,
      });
    }

    const allowedStatuses = ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];
    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status '${nextStatus}'.`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
}
