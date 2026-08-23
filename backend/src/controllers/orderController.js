const Order = require("../models/Order");
const User = require("../models/User");
const { calculatePrice } = require("../services/pricingService");
const { getMessages, expireChat } = require("../services/chatService");
const { getIo } = require("../socket");

const activeStatuses = ["Queued", "Approved", "Printing", "Printed"];
const previousStatuses = ["Delivered", "Declined"];

function cleanRequirements(body) {
  let raw;
  try {
    raw = typeof body.requirements === "string" ? JSON.parse(body.requirements) : body.requirements || body;
  } catch (_error) {
    const error = new Error("Invalid requirements payload");
    error.status = 400;
    throw error;
  }
  return {
    printType: raw.printType === "color" ? "color" : "bw",
    copies: Math.max(Number(raw.copies) || 1, 1),
    paperSize: raw.paperSize === "A3" ? "A3" : "A4",
    sides: raw.sides === "double" ? "double" : "single",
    binding: raw.binding === true || raw.binding === "true",
    passportPhoto: raw.passportPhoto === true || raw.passportPhoto === "true",
    pages: Math.max(Number(raw.pages) || 1, 1)
  };
}

async function nextQueueNumber() {
  const last = await Order.findOne({ status: { $in: activeStatuses } }).sort({ queueNumber: -1 });
  return last ? last.queueNumber + 1 : 1;
}

async function renumberQueue() {
  const queued = await Order.find({ status: { $in: activeStatuses } }).sort({ queueNumber: 1, createdAt: 1 });
  await Promise.all(
    queued.map((order, index) => {
      order.queueNumber = index + 1;
      return order.save();
    })
  );
}

async function estimatePrice(req, res) {
  const requirements = cleanRequirements(req.body);
  res.json({ price: calculatePrice(requirements), requirements });
}

async function createOrder(req, res) {
  if (!req.files?.length) return res.status(400).json({ message: "At least one file is required" });
  const roomNumber = String(req.body.roomNumber || "").trim().toUpperCase();
  if (!/^[ABCEFG][0-9]{3}$/.test(roomNumber)) {
    return res.status(400).json({ message: "Enter a valid delivery room (A123, B123, C123, E123, F123, or G123)" });
  }
  const requirements = cleanRequirements(req.body);
  const price = calculatePrice(requirements);
  const queueNumber = await nextQueueNumber();
  const orderId = `PRN-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`;
  const files = req.files.map((file) => ({
    originalName: file.originalname,
    filename: file.filename,
    mimetype: file.mimetype,
    size: file.size,
    url: `/uploads/${file.filename}`
  }));

  const order = await Order.create({
    orderId,
    userId: req.user._id,
    files,
    title: req.body.title || files[0].originalName,
    description: req.body.description || "",
    roomNumber,
    requirements,
    price,
    queueNumber,
    estimatedTime: "9pm",
    statusHistory: [{ status: "Queued", note: "Order created" }]
  });
  await User.findByIdAndUpdate(req.user._id, { $push: { orders: order._id } });
  getIo()?.emit("queue:updated");
  res.status(201).json(order);
}

async function listMyOrders(req, res) {
  const statusGroup = req.query.statusGroup === "previous" ? previousStatuses : activeStatuses;
  const orders = await Order.find({ userId: req.user._id, status: { $in: statusGroup } }).sort({
    queueNumber: 1,
    createdAt: -1
  });
  res.json(orders);
}

async function getMyOrder(req, res) {
  const order = await Order.findOne({ orderId: req.params.orderId, userId: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  const chat = await getMessages(order.orderId);
  res.json({ order, chat });
}

async function deleteMyOrder(req, res) {
  const order = await Order.findOne({ orderId: req.params.orderId, userId: req.user._id });
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "Queued") return res.status(400).json({ message: "Only queued orders can be deleted" });
  await order.deleteOne();
  await renumberQueue();
  getIo()?.emit("queue:updated");
  res.json({ message: "Order deleted" });
}

async function listAdminOrders(req, res) {
  const statusGroup = req.query.statusGroup === "previous" ? previousStatuses : activeStatuses;
  const orders = await Order.find({ status: { $in: statusGroup } })
    .populate("userId", "phoneNumber")
    .sort({ queueNumber: 1, createdAt: 1 });
  res.json(orders);
}

async function getAdminOrder(req, res) {
  const order = await Order.findOne({ orderId: req.params.orderId }).populate("userId", "phoneNumber");
  if (!order) return res.status(404).json({ message: "Order not found" });
  const chat = await getMessages(order.orderId);
  res.json({ order, chat });
}

async function updateOrder(req, res) {
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ message: "Order not found" });

  const { status, estimatedTime, price } = req.body;
  if (status && status !== order.status) {
    order.status = status;
    order.statusHistory.push({ status, note: "Updated by admin" });
  }
  if (estimatedTime !== undefined) order.estimatedTime = String(estimatedTime || "9pm").trim() || "9pm";
  if (price !== undefined) order.price = Math.max(Number(price) || 0, 0);
  if (req.body.paymentStatus === "Paid") {
    order.paymentStatus = "Paid";
    order.paidAmount = Math.max(Number(req.body.paidAmount ?? order.price) || 0, 0);
    order.paidAt = order.paidAt || new Date();
  } else if (req.body.paymentStatus === "Pending") {
    order.paymentStatus = "Pending";
    order.paidAmount = 0;
    order.paidAt = null;
  }
  await order.save();

  if (["Delivered", "Declined"].includes(order.status)) {
    await expireChat(order.orderId);
    await renumberQueue();
  }

  getIo()?.to(`order_${order.orderId}`).emit("order:updated", order);
  getIo()?.emit("queue:updated");
  res.json(order);
}

module.exports = {
  estimatePrice,
  createOrder,
  listMyOrders,
  getMyOrder,
  deleteMyOrder,
  listAdminOrders,
  getAdminOrder,
  updateOrder
};
