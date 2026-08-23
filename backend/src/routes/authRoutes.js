const router = require("express").Router();
const { requestOtp, verifyUserOtp } = require("../controllers/authController");

router.post("/request-otp", requestOtp);
router.post("/verify-otp", verifyUserOtp);

module.exports = router;
