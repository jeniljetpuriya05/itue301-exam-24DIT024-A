import mongoose from 'mongoose';

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, 'Tracking ID is required'],
      unique: true,
      trim: true,
      match: [/^SP-\d{4}-\d{4,}$/, 'Tracking ID must follow SP-YYYY-NNNN format'],
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer reference is required'],
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'Origin hub reference is required'],
    },
    destinationCity: {
      type: String,
      required: [true, 'Destination city is required'],
      trim: true,
      minlength: [2, 'Destination city must be at least 2 characters'],
    },
    weightKg: {
      type: Number,
      required: [true, 'Weight in kg is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [100, 'Weight cannot exceed 100 kg'],
    },
    serviceType: {
      type: String,
      required: [true, 'Service type is required'],
      enum: ['standard', 'express'],
    },
    charge: {
      type: Number,
      required: [true, 'Charge is required'],
      min: [50, 'Charge cannot be less than ₹50'],
    },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  {
    timestamps: true,
    collection: 'Parcel',
  }
);

export const Parcel = mongoose.model('Parcel', parcelSchema);
