const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    originalName: String,
    filename: String,
    mimetype: String,
    size: Number,
    url: String
  },
  { _id: false }
);

const requirementsSchema = new mongoose.Schema(
  {
    printType: { type: String, enum: ["bw", "color"], default: "bw" },
    copies: { type: Number, min: 1, default: 1 },
    paperSize: { type: String, enum: ["A4", "A3"], default: "A4" },
    sides: { type: String, enum: ["single", "double"], default: "single" },
    binding: { type: Boolean, default: false },
    passportPhoto: { type: Boolean, default: false },
    pages: { type: Number, min: 1, default: 1 }
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: String,
    note: String,
    at: { type: Date, default: Date.now }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    files: [fileSchema],
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    roomNumber: { type: String, trim: true, uppercase: true },
    requirements: requirementsSchema,
    price: { type: Number, required: true },
    paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
    paidAmount: { type: Number, min: 0, default: 0 },
    paidAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["Queued", "Approved", "Printing", "Printed", "Delivered", "Declined"],
      default: "Queued"
    },
    queueNumber: { type: Number, required: true },
    estimatedTime: { type: String, default: "9pm" },
    statusHistory: [statusHistorySchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
