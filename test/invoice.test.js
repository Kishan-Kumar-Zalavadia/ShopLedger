'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 'RICE-5', name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { id: 'GHEE-12', name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    invoice: { subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434, gstPercents: [5, 12] },
    checkout: { subtotal: 400, discount: 0, tax: 34, total: 434 }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 'DAL-5', name: 'Dal', price: 300, qty: 1, hsn: '0713', gstRate: 5 },
      { id: 'SPICE-12', name: 'Spice', price: 300, qty: 1, hsn: '0904', gstRate: 12 }
    ],
    invoice: { subtotal: 600, discount: 60, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 585.9, gstPercents: [5, 12] },
    checkout: { subtotal: 600, discount: 60, tax: 45.9, total: 585.9 }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 'BULK-RICE-5', name: 'Bulk Rice', price: 1600, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 'BULK-GHEE-12', name: 'Bulk Ghee', price: 640, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    invoice: { subtotal: 2240, discount: 150, tax: 146.3, cgst: 73.15, sgst: 73.15, total: 2236.3, gstPercents: [5, 12] },
    checkout: { subtotal: 2240, discount: 150, tax: 146.3, total: 2236.3 }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 'TEA-18', name: 'Tea', price: 250, qty: 2, hsn: '0902', gstRate: 18 },
      { id: 'COFFEE-18', name: 'Coffee', price: 150, qty: 1, hsn: '0901', gstRate: 18 }
    ],
    invoice: { subtotal: 650, discount: 0, tax: 117, cgst: 58.5, sgst: 58.5, total: 767, gstPercents: [18, 18] },
    checkout: { subtotal: 650, discount: 0, tax: 117, total: 767 }
  }
];

orders.forEach(function (order) {
  test('CURRENT BEHAVIOUR: invoice figures for order #' + order.id, function () {
    var invoiceFigures = invoice.computeInvoiceFigures(order);
    var checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      gstPercents: invoiceFigures.rows.map(function (row) { return row.gstPercent; })
    }, order.invoice);
    assert.deepEqual({
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      total: checkoutFigures.total
    }, order.checkout);
  });
});

test('invoice matches checkout subtotal, coupon, per-line GST, and total', function () {
  orders.forEach(function (order) {
    var invoiceFigures = invoice.computeInvoiceFigures(order);
    var checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.equal(invoiceFigures.subtotal, checkoutFigures.subtotal, 'order #' + order.id + ' subtotal');
    assert.equal(invoiceFigures.discount, checkoutFigures.discount, 'order #' + order.id + ' coupon discount');
    assert.equal(invoiceFigures.tax, checkoutFigures.tax, 'order #' + order.id + ' GST');
    assert.equal(invoiceFigures.total, checkoutFigures.total, 'order #' + order.id + ' total');
    assert.deepEqual(invoiceFigures.rows.map(function (row) { return row.gstPercent; }),
      checkoutFigures.lines.map(function (line) { return line.gstPercent; }), 'order #' + order.id + ' HSN slabs');
  });
});
