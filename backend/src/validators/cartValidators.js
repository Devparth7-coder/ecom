const { body, param } = require("express-validator");

exports.addToCartValidator = [
  body("productId").isMongoId(),
  body("qty").optional().isInt({ min: 1, max: 99 }),
];

exports.updateCartItemValidator = [
  param("productId").isMongoId(),
  body("qty").isInt({ min: 1, max: 99 }),
];

exports.applyCouponValidator = [
  body("code").isString().trim().notEmpty(),
];
