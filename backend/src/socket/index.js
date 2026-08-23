const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const Order = require("../models/Order");
const { addMessage, getMessages } = require("../services/chatService");

let io;

function initSocket(server) {
  const origins = [
    "http://localhost:5173",
    "http://localhost:4173",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:4173",
    "http://0.0.0.0:5173",
    "http://0.0.0.0:4173",
    process.env.FRONTEND_URL,
    process.env.PRODUCTION_FRONTEND_URL
  ].filter(Boolean);

  io = new Server(server, {
    cors: {
      origin(origin, callback) {
        if (!origin || origins.includes(origin)) return callback(null, true);
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
      methods: ["GET", "POST"]
    }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (_error) {
      next(new Error("Invalid socket token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("order:join", async ({ orderId }, callback) => {
      const order = await Order.findOne({ orderId });
      if (!order) return callback?.({ error: "Order not found" });
      const isOwner = socket.user.role === "user" && String(order.userId) === socket.user.id;
      const isAdmin = socket.user.role === "admin";
      if (!isOwner && !isAdmin) return callback?.({ error: "Not allowed" });
      const room = `order_${orderId}`;
      socket.join(room);
      callback?.({ messages: await getMessages(orderId) });
    });

    socket.on("chat:send", async ({ orderId, message }, callback) => {
      const order = await Order.findOne({ orderId });
      if (!order) return callback?.({ error: "Order not found" });
      const isOwner = socket.user.role === "user" && String(order.userId) === socket.user.id;
      const isAdmin = socket.user.role === "admin";
      if (!isOwner && !isAdmin) return callback?.({ error: "Not allowed" });
      const cleanMessage = String(message || "").trim().slice(0, 500);
      if (!cleanMessage) return callback?.({ error: "Message required" });
      const chat = {
        sender: socket.user.role,
        message: cleanMessage,
        timestamp: new Date().toISOString()
      };
      await addMessage(orderId, chat);
      io.to(`order_${orderId}`).emit("chat:message", chat);
      callback?.({ ok: true });
    });
  });
}

function getIo() {
  return io;
}

module.exports = { initSocket, getIo };
