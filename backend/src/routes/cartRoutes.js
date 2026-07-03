const router = require("express").Router();
const c = require("../controllers/cartController");
const v = require("../validators/cartValidators");
const run = require("../middleware/validate");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/", c.getCart);
router.post("/", v.addToCartValidator, run, c.addToCart);
router.patch("/:productId", v.updateCartItemValidator, run, c.updateCartItem);
router.delete("/:productId", c.removeFromCart);
router.delete("/", c.clearCart);

router.post("/coupon", v.applyCouponValidator, run, c.applyCoupon);
router.delete("/coupon", c.removeCoupon);

module.exports = router;
