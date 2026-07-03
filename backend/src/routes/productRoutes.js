const router = require("express").Router();
const c = require("../controllers/productController");
const v = require("../validators/productValidators");
const run = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");

router.get("/", c.getProducts);
router.get("/categories", c.getCategories);
router.get("/top", c.getTopProducts);
router.get("/:id", c.getProductById);
router.post("/:id/reviews", protect, c.createReview);

// Admin
router.post(
  "/",
  protect,
  authorize("admin"),
  v.createProductValidator,
  run,
  c.createProduct
);
router.patch(
  "/:id",
  protect,
  authorize("admin"),
  v.updateProductValidator,
  run,
  c.updateProduct
);
router.delete("/:id", protect, authorize("admin"), c.deleteProduct);

module.exports = router;
