import mongoose from 'mongoose';
import { parcelEvents } from '../events/parcelEvents.js';
import { Customer } from '../models/Customer.js';
import { Hub } from '../models/Hub.js';
import { Parcel } from '../models/Parcel.js';
import { calculateParcelCharge } from '../utils/pricing.js';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

async function findParcelByIdOrTracking(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    return Parcel.findById(idParam);
  }
  return Parcel.findOne({ trackingId: idParam });
}

/**
 * POST /api/v1/parcels
 * Customer only: validates operational hub, computes charge server-side,
 * generates unique trackingId, and saves parcel (201).
 */
export async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is invalid.',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational.',
      });
    }

    const numericWeight = Number(weightKg);
    // Server-side charge calculation (ignores any client-sent charge)
    const charge = calculateParcelCharge(numericWeight, serviceType);
    const trackingId = generateTrackingId();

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

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || 'unknown',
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
 * Customer only: filters by req.user.id, sorts newest first, populates originHubId ('name city').
 */
export async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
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
 * Owner only: allowed only when status is 'booked' (else 400).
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
        message: `Cannot cancel parcel in '${parcel.status}' status. Only booked parcels can be cancelled.`,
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
 * Agent only: moves forward only along FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'].
 * Any backward or skipped move returns 400.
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

    const currentIndex = FLOW.indexOf(parcel.status);
    if (currentIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance status from '${parcel.status}'.`,
      });
    }

    const requestedStatus = req.body?.status;
    const nextStatus = requestedStatus || FLOW[currentIndex + 1];
    const newIndex = FLOW.indexOf(nextStatus);

    if (newIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${nextStatus || 'none'}'. Must follow: ${FLOW.join(' → ')}.`,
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
