import { CURRENCIES } from '../data/defaultInvoice';

/**
 * Calculates raw price, discount, taxable value, and tax amount for a single line item.
 */
export function calculateLineItem(item) {
  const qty = Math.max(0, Number(item.quantity) || 0);
  const price = Math.max(0, Number(item.unitPrice) || 0);
  const rawSubtotal = qty * price;

  const discountVal = Number(item.discount) || 0;
  let discountAmount = 0;

  if (item.discountType === 'fixed') {
    discountAmount = Math.min(rawSubtotal, Math.max(0, discountVal));
  } else {
    // Default: percent
    discountAmount = (rawSubtotal * Math.min(100, Math.max(0, discountVal))) / 100;
  }

  const taxableAmount = Math.max(0, rawSubtotal - discountAmount);
  const taxRate = Math.max(0, Number(item.taxRate) || 0);
  const taxAmount = (taxableAmount * taxRate) / 100;
  const lineTotal = taxableAmount + taxAmount;

  return {
    rawSubtotal,
    discountAmount,
    taxableAmount,
    taxRate,
    taxAmount,
    lineTotal,
  };
}

/**
 * Calculates all overall totals, discounts, taxes, and balance for an invoice.
 */
export function calculateInvoiceTotals(invoice) {
  const items = invoice.items || [];
  
  let subtotal = 0;
  let totalLineDiscount = 0;
  let totalTax = 0;
  let itemsTotal = 0;

  // Track breakdown of taxes by percentage rate
  const taxBreakdown = {};

  items.forEach((item) => {
    const calc = calculateLineItem(item);
    subtotal += calc.rawSubtotal;
    totalLineDiscount += calc.discountAmount;
    totalTax += calc.taxAmount;
    itemsTotal += calc.lineTotal;

    const rateKey = `${calc.taxRate}%`;
    if (!taxBreakdown[rateKey]) {
      taxBreakdown[rateKey] = { rate: calc.taxRate, taxable: 0, amount: 0 };
    }
    taxBreakdown[rateKey].taxable += calc.taxableAmount;
    taxBreakdown[rateKey].amount += calc.taxAmount;
  });

  // Global invoice discount
  const globalDiscountVal = Number(invoice.globalDiscount) || 0;
  let globalDiscountAmount = 0;
  const baseForGlobal = Math.max(0, subtotal - totalLineDiscount);

  if (invoice.globalDiscountType === 'fixed') {
    globalDiscountAmount = Math.min(baseForGlobal, Math.max(0, globalDiscountVal));
  } else {
    // Percentage
    globalDiscountAmount = (baseForGlobal * Math.min(100, Math.max(0, globalDiscountVal))) / 100;
  }

  const totalDiscount = totalLineDiscount + globalDiscountAmount;
  const shippingFee = Math.max(0, Number(invoice.shippingFee) || 0);

  // Grand total
  const grandTotal = Math.max(0, subtotal - totalDiscount + totalTax + shippingFee);
  
  const amountPaid = Math.max(0, Number(invoice.amountPaid) || 0);
  const balanceDue = Math.max(0, grandTotal - amountPaid);

  return {
    subtotal,
    totalLineDiscount,
    globalDiscountAmount,
    totalDiscount,
    totalTax,
    taxBreakdown,
    shippingFee,
    grandTotal,
    amountPaid,
    balanceDue,
    itemCount: items.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0),
  };
}

/**
 * Returns currency symbol for a currency code.
 */
export function getCurrencySymbol(code = 'USD') {
  const found = CURRENCIES.find((c) => c.code === code);
  return found ? found.symbol : '$';
}

/**
 * Formats a numeric amount with proper commas, decimals, and currency symbol.
 */
export function formatCurrency(amount, currencyCode = 'USD') {
  const num = Number(amount) || 0;
  const symbol = getCurrencySymbol(currencyCode);
  
  try {
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);

    return `${symbol}${formatted}`;
  } catch (e) {
    return `${symbol}${num.toFixed(2)}`;
  }
}

/**
 * Pretty prints date (e.g. "Sep 26, 2026")
 */
export function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const parts = dateString.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch (e) {
    return dateString;
  }
}
