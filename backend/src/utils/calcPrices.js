/**
 * Centralized price calculator. Mirrors what the frontend shows so the server
 * is the source of truth for checkout.
 */
function calcPrices({ items, coupon, shippingThreshold = 50, taxRate = 0.08 }) {
  // items: [{ price, qty }]
  const itemsPrice = +items
    .reduce((sum, it) => sum + it.price * it.qty, 0)
    .toFixed(2);

  let discountAmount = 0;
  if (coupon) {
    if (coupon.type === "percent") {
      discountAmount = +(itemsPrice * (coupon.value / 100)).toFixed(2);
    } else {
      discountAmount = +Math.min(coupon.value, itemsPrice).toFixed(2);
    }
  }

  const afterDiscount = +(itemsPrice - discountAmount).toFixed(2);
  const taxPrice = +(afterDiscount * taxRate).toFixed(2);
  const shippingPrice = afterDiscount >= shippingThreshold ? 0 : 9.99;
  const totalPrice = +(afterDiscount + taxPrice + shippingPrice).toFixed(2);

  return {
    itemsPrice,
    discountAmount,
    taxPrice,
    shippingPrice,
    totalPrice,
  };
}

module.exports = calcPrices;
