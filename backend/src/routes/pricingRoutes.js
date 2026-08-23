const router = require("express").Router();
const { requireAdmin } = require("../middleware/auth");
const { readPricing, savePricing } = require("../controllers/pricingController");

router.get("/", readPricing);
router.put("/", requireAdmin, savePricing);

module.exports = router;
