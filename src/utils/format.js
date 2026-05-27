/**
 * Formatting helpers for currency, numbers, and holdings.
 */

/**
 * Formats a number as Indian Rupee currency.
 * Handles very small and very large numbers gracefully.
 */
export function formatINR(value) {
  if (value === 0) return '₹0.00';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';

  if (abs < 0.0001) {
    return `${sign}₹${abs.toExponential(2)}`;
  }
  if (abs >= 100000) {
    return `${sign}₹${abs.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }
  return `${sign}₹${abs.toFixed(2)}`;
}

/**
 * Formats a number as INR with an explicit + prefix for positives.
 */
export function formatGain(value) {
  if (Math.abs(value) < 1e-10) return '~₹0.00';
  const formatted = formatINR(Math.abs(value));
  return value >= 0 ? `+${formatted}` : `-${formatted}`;
}

/**
 * Formats a token quantity.
 * Very small values use scientific notation.
 */
export function formatTokenAmount(value, decimals = 6) {
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs < 0.000001) return abs.toExponential(2);
  if (abs >= 1000000) return abs.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  return abs.toFixed(decimals).replace(/\.?0+$/, '');
}

/**
 * Formats a token price.
 */
export function formatPrice(value) {
  if (value >= 100) {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  }
  if (value >= 1) return `₹${value.toFixed(4)}`;
  if (value >= 0.0001) return `₹${value.toFixed(6)}`;
  return `₹${value.toExponential(3)}`;
}

/**
 * Returns true if a gain value is effectively zero (floating point noise).
 */
export function isNegligible(value) {
  return Math.abs(value) < 1e-10;
}
