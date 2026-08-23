const router = require("express").Router();
const { requireUser } = require("../middleware/auth");
const upload = require("../middleware/upload");
const {
  estimatePrice,
  createOrder,
  listMyOrders,
  getMyOrder,
  deleteMyOrder
} = require("../controllers/orderController");

router.use(requireUser);
router.post("/estimate", estimatePrice);
router.get("/", listMyOrders);
router.post("/", upload.array("files", 6), createOrder);
router.get("/:orderId", getMyOrder);
router.delete("/:orderId", deleteMyOrder);

module.exports = router;
