// Mismos parámetros y orden de redondeo de Hero.jsx. El formulario existente no se modifica.
export const RESIDENTIAL_RATE = 3;
export const SAVINGS_RATIO = 0.99;
export const DEFAULT_MONTHLY_KWH = 600;
export const MIN_MONTHLY_KWH = 1;
export const MAX_MONTHLY_KWH = 100000;

export function calculateResidentialSavings(monthlyKwh) {
  const consumption = Math.min(MAX_MONTHLY_KWH, Math.max(MIN_MONTHLY_KWH, Math.round(Number(monthlyKwh) || DEFAULT_MONTHLY_KWH)));
  const monthlySavings = Math.round(consumption * RESIDENTIAL_RATE * SAVINGS_RATIO);
  const bimonthlyCost = consumption * RESIDENTIAL_RATE * 2;
  const bimonthlySavings = monthlySavings * 2;
  return {
    monthlyKwh: consumption, monthlySavings, bimonthlyCost, bimonthlySavings,
    bimonthlyRemaining: bimonthlyCost - bimonthlySavings,
    annualSavings: monthlySavings * 12,
  };
}
