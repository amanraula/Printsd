const router = require("express").Router();
const { adminLogin } = require("../controllers/authController");
const { requireAdmin } = require("../middleware/auth");
const { listAdminOrders, getAdminOrder, updateOrder } = require("../controllers/orderController");

router.post("/login", adminLogin);
router.use(requireAdmin);
router.get("/orders", listAdminOrders);
router.get("/orders/:orderId", getAdminOrder);
router.patch("/orders/:orderId", updateOrder);

module.exports = router;
