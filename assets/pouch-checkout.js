// Public Stripe Payment Links only. Stripe must enforce both quantities and
// shipping rates. No price, customer data or quantity is sent in the URL.
var proaminaPouchCheckout = (function () {
  'use strict';
  var links = {
    1: '', // Fixed quantity, €20 shipping
    2: '', // Fixed quantity, €20 shipping
    3: '', // Fixed quantity, €20 shipping
    4: ''  // Starts at 4, minimum 4, maximum 99, free shipping
  };
  var unitPrice = 20;
  var freeFrom = 80;
  var shippingFee = 20;
  var firstFreeQty = freeFrom / unitPrice;
  var urls = Object.values(links);
  // If configuration is incomplete, retain the original email flow for all products.
  if (new Set(urls).size !== firstFreeQty || !urls.every(function (url) {
    return /^https:\/\/buy\.stripe\.com\/(?!test_)[A-Za-z0-9]{12,}$/.test(url);
  })) return null;

  function quote(quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
    var group = Math.min(quantity, firstFreeQty);
    var subtotal = group * unitPrice;
    var shipping = subtotal >= freeFrom ? 0 : shippingFee;
    return {
      url: links[group],
      adjustable: group === firstFreeQty,
      quantity: group,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping
    };
  }
  return Object.freeze({quote: quote, unitPrice: unitPrice, firstFreeQty: firstFreeQty});
})();
