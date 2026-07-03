const { body } = require("express-validator");

exports.createOrderValidator = [
  body("shippingAddress.fullName").trim().notEmpty(),
  body("shippingAddress.street").trim().notEmpty(),
  body("shippingAddress.city").trim().notEmpty(),
  body("shippingAddress.state").trim().notEmpty(),
  body("shippingAddress.zip").trim().notEmpty(),
  body("shippingAddress.country").trim().notEmpty(),
  body("paymentMethod").optional().isIn(["stripe", "paystack", "cod"]),
];
