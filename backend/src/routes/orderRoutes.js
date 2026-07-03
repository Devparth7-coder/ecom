const router = require("express").Router();
const c = require("../controllers/orderController");
const v = require("../validators/orderValidators");
const run = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");

router.post("/", protect, v.createOrderValidator, run, c.createOrder);
router.get("/mine", protect, c.getMyOrders);
router.get("/:id", protect, c.getOrderById);
router.post("/:id/pay", protect, c.markAsPaid);

router.get("/", protect, authorize("admin"), c.getAllOrders);
router.patch("/:id/status", protect, authorize("admin"), c.updateOrderStatus);

module.exports = router;
