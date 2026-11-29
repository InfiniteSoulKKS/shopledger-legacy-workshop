const assert = require('node:assert/strict');
const test = require('node:test');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('invoice uses the same HSN GST slab as checkout when gstRate is absent', () => {
  const items = [
    {
      id: 1,
      name: 'Rice',
      sku: 'RICE-1',
      hsn: '1006',
      price: 100,
      qty: 2
    }
  ];

  const billed = pricing.computeTotals(items, '');
  const printed = invoice.computeInvoiceFigures({ items: items, coupon: '' });

  assert.deepStrictEqual(
    {
      subtotal: billed.subtotal,
      discount: billed.discount,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total,
      gstPercent: billed.lines[0].gstPercent
    },
    {
      subtotal: 200,
      discount: 0,
      tax: 10,
      cgst: 5,
      sgst: 5,
      total: 210,
      gstPercent: 5
    }
  );

  assert.deepStrictEqual(
    {
      subtotal: printed.subtotal,
      discount: printed.discount,
      tax: printed.tax,
      cgst: printed.cgst,
      sgst: printed.sgst,
      total: printed.total,
      gstPercent: printed.rows[0].gstPercent
    },
    {
      subtotal: 200,
      discount: 0,
      tax: 10,
      cgst: 5,
      sgst: 5,
      total: 210,
      gstPercent: 5
    }
  );
});

test('invoice uses checkout coupon discount and taxable amount', () => {
  const items = [
    {
      id: 2,
      name: 'Rice',
      sku: 'RICE-2',
      hsn: '1006',
      price: 1000,
      qty: 1
    }
  ];

  const billed = pricing.computeTotals(items, 'SAVE10');
  const printed = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });

  assert.deepStrictEqual(
    {
      subtotal: billed.subtotal,
      discount: billed.discount,
      taxable: billed.taxable,
      tax: billed.tax,
      total: billed.total
    },
    {
      subtotal: 1000,
      discount: 100,
      taxable: 900,
      tax: 45,
      total: 945
    }
  );

  assert.deepStrictEqual(
    {
      subtotal: printed.subtotal,
      discount: printed.discount,
      tax: printed.tax,
      total: printed.total
    },
    {
      subtotal: 1000,
      discount: 100,
      tax: 45,
      total: 945
    }
  );
});

test('invoice uses checkout per-line GST rounding for the total and split', () => {
  const items = [
    { id: 3, name: 'Item A', price: 0.03, qty: 1, gstRate: 18 },
    { id: 4, name: 'Item B', price: 0.03, qty: 1, gstRate: 18 }
  ];

  const billed = pricing.computeTotals(items, '');
  const printed = invoice.computeInvoiceFigures({ items: items, coupon: '' });

  assert.deepStrictEqual(
    {
      subtotal: billed.subtotal,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total
    },
    {
      subtotal: 0.06,
      tax: 0.02,
      cgst: 0.01,
      sgst: 0.01,
      total: 0.08
    }
  );

  assert.deepStrictEqual(
    {
      subtotal: printed.subtotal,
      tax: printed.tax,
      cgst: printed.cgst,
      sgst: printed.sgst,
      total: printed.total
    },
    {
      subtotal: 0.06,
      tax: 0.02,
      cgst: 0.01,
      sgst: 0.01,
      total: 0.08
    }
  );
});
