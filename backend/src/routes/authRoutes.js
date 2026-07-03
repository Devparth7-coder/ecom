const router = require("express").Router();
const c = require("../controllers/authController");
const v = require("../validators/authValidators");
const run = require("../middleware/validate");
const { protect } = require("../middleware/auth");

router.post("/register", v.registerValidator, run, c.register);
router.post("/login", v.loginValidator, run, c.login);
router.get("/me", protect, c.getMe);
router.patch("/me", protect, v.updateProfileValidator, run, c.updateProfile);
router.patch("/me/password", protect, c.changePassword);

module.exports = router;
