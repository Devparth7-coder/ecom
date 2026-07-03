const { body, param } = require("express-validator");

exports.createProductValidator = [
  body("title").trim().notEmpty().isLength({ max: 200 }),
  body("description").trim().notEmpty().isLength({ max: 5000 }),
  body("category").isIn([
    "electronics", "fashion", "home", "books",
    "sports", "beauty", "toys", "grocery",
  ]),
  body("price").isFloat({ min: 0 }),
  body("stock").isInt({ min: 0 }),
  body("discountPercent").optional().isInt({ min: 0, max: 90 }),
  body("images").optional().isArray(),
];

exports.updateProductValidator = [
  param("id").isMongoId(),
  body("title").optional().trim().notEmpty(),
  body("price").optional().isFloat({ min: 0 }),
  body("stock").optional().isInt({ min: 0 }),
  body("discountPercent").optional().isInt({ min: 0, max: 90 }),
];
