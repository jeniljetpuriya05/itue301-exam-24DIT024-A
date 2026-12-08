/**
 * Charge calculation rule for SwiftParcel (Tasks 1 & 4):
 * charge = ₹50 + ₹20 × weightKg; multiply by 1.5 for express; round to the nearest rupee.
 * Example: 2 kg express = (50 + 40) × 1.5 = ₹135.
 *
 * @param {number|string} weightKg
 * @param {'standard'|'express'} serviceType
 * @returns {number}
 */
export function calculateParcelCharge(weightKg, serviceType = 'standard') {
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight <= 0) {
    return 0;
  }

  const baseAndWeight = 50 + 20 * weight;
  const total = serviceType === 'express' ? baseAndWeight * 1.5 : baseAndWeight;
  return Math.round(total);
}

/**
 * Returns itemized charge breakdown for live quote preview in BookParcelPage.
 */
export function getChargeBreakdown(weightKg, serviceType = 'standard') {
  const weight = Number(weightKg);
  const validWeight = Number.isFinite(weight) && weight > 0 ? weight : 0;
  const baseFee = validWeight > 0 ? 50 : 0;
  const weightFee = validWeight > 0 ? 20 * validWeight : 0;
  const subtotal = baseFee + weightFee;
  const expressSurcharge = serviceType === 'express' ? subtotal * 0.5 : 0;
  const total = calculateParcelCharge(validWeight, serviceType);

  return {
    baseFee,
    weightFee,
    subtotal,
    expressSurcharge,
    total,
  };
}
