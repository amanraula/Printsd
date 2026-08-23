const router = require("express").Router();
const { requireAdmin } = require("../middleware/auth");
const { adminAnalytics, trackEvent } = require("../controllers/analyticsController");

router.post("/events", trackEvent);
router.get("/summary", requireAdmin, adminAnalytics);

module.exports = router;