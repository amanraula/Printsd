const mongoose = require("mongoose");

const analyticsEventSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["visit", "click"], required: true },
    sessionId: { type: String, required: true, index: true },
    path: { type: String, default: "/" },
    target: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AnalyticsEvent", analyticsEventSchema);