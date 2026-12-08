const ALLOWED_SERVICE_TYPES = ['standard', 'express'];

/**
 * Validates POST /api/v1/parcels request body before any database call.
 * Checks destinationCity (non-empty), weightKg (valid number > 0), and serviceType.
 */
export function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (!originHubId || typeof originHubId !== 'string' || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required.',
    });
  }

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string.',
    });
  }

  const numericWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    !Number.isFinite(numericWeight) ||
    numericWeight < 0.1 ||
    numericWeight > 100
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number between 0.1 and 100.',
    });
  }

  if (!ALLOWED_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'.",
    });
  }

  return next();
}
