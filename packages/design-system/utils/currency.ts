/**
 * ❌ DELETED - DO NOT RECREATE
 *
 * All currency formatting functions have been PERMANENTLY REMOVED.
 * Client-side currency formatting causes rounding errors and data corruption.
 *
 * ✅ CORRECT APPROACH:
 * Backend must provide pre-formatted display values with _display suffix:
 * - amount_display: "₹12.50 Cr"
 * - total_display: "₹1.25 L"
 * - budget_display: "₹5.00 Cr"
 *
 * Frontend displays these directly. NO client-side formatting.
 *
 * ❌ DO NOT RECREATE:
 * - formatCurrency()
 * - formatCurrencyDetailed()
 * - formatCurrencyCompact()
 * - parseCurrency()
 * - ANY function using toFixed() for currency
 * - ANY function dividing by 100000 (L) or 10000000 (Cr)
 *
 * Rounding kills data accuracy. Backend formats, frontend displays.
 */

// This file intentionally left empty.
// All formatting functions deleted to prevent data corruption.
