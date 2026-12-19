// Public Stripe Payment Links only. Stripe must enforce both quantities and
// shipping rates. No price, customer data or quantity is sent in the URL.
var proaminaPouchCheckout = (function () {
  'use strict';
  var links = {
    1: 'https://buy.stripe.com/9B68wO6by2EmeXEa9ZaIM01', // Fixed quantity, €20 shipping
    2: 'https://buy.stripe.com/bJebJ0bvS0we16Obe3aIM03', // Fixed quantity, €20 shipping
    3: 'https://buy.stripe.com/dRm7sKdE0fr82aS6XNaIM00', // Fixed quantity, €20 shipping
    4: 'https://buy.stripe.com/7sY4gyczWdj04j0be3aIM02'  // Starts at 4, minimum 4, maximum 99, free shipping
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

  // The reference is a fixed campaign label, never a customer identifier.
  // Limit attribution to the current page. No cookies or raw query data.
  function campaignSuffix() {
    if (typeof window === 'undefined' || !window.location.search || typeof URLSearchParams === 'undefined') return '';
    var params = new URLSearchParams(window.location.search);
    if (params.get('utm_campaign') !== 'due_bicchieri') return '';
    var key = [params.get('utm_source'), params.get('utm_medium'), params.get('utm_content')].join('/');
    var sources = {
      'italprotein/owned/home': 'home_it',
      'italprotein/owned/home_en': 'home_en',
      'italprotein/owned/shop': 'shop',
      'instagram/organic_social/bio': 'ig_bio',
      'instagram/organic_social/storia': 'ig_storia',
      'facebook/organic_social/prova': 'fb_prova',
      'facebook/organic_social/quattro': 'fb_quattro',
      'whatsapp/referral/quattro': 'wa_quattro'
    };
    return Object.hasOwn(sources, key) ? '?client_reference_id=b2c200_' + sources[key] : '';
  }
  var campaign = campaignSuffix();

  function quote(quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
    var group = Math.min(quantity, firstFreeQty);
    var subtotal = group * unitPrice;
    var shipping = subtotal >= freeFrom ? 0 : shippingFee;
    return {
      url: links[group] + campaign,
      adjustable: group === firstFreeQty,
      quantity: group,
      subtotal: subtotal,
      shipping: shipping,
      total: subtotal + shipping
    };
  }
  return Object.freeze({quote: quote, unitPrice: unitPrice, firstFreeQty: firstFreeQty});
})();
