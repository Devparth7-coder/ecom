const { body } = require("express-validator");

exports.registerValidator = [
  body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name 2-60 chars"),
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

exports.loginValidator = [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password required"),
];

exports.updateProfileValidator = [
  body("name").optional().trim().isLength({ min: 2, max: 60 }),
  body("email").optional().isEmail().normalizeEmail(),
];
