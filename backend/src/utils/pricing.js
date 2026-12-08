/**
 * Charge calculation rule:
 * charge = ₹50 + ₹20 × weightKg; multiply by 1.5 for express; round to nearest rupee.
 */
export function calculateParcelCharge(weightKg, serviceType = 'standard') {
  const weight = Number(weightKg);
  const baseAndWeight = 50 + 20 * weight;
  const total = serviceType === 'express' ? baseAndWeight * 1.5 : baseAndWeight;
  return Math.round(total);
}
