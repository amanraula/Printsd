const AnalyticsEvent = require("../models/AnalyticsEvent");
const Order = require("../models/Order");

async function recordEvent({ type, sessionId, path, target }) {
  if (!["visit", "click"].includes(type) || !sessionId) return;
  await AnalyticsEvent.create({
    type,
    sessionId: String(sessionId).slice(0, 120),
    path: String(path || "/").slice(0, 300),
    target: String(target || "").slice(0, 200)
  });
}

async function getAnalytics() {
  const [orders, events, daily] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          paid: { $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, 1, 0] } },
          amountPaid: { $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, "$paidAmount", 0] } },
          approved: { $sum: { $cond: [{ $in: ["Approved", "$statusHistory.status"] }, 1, 0] } },
          printed: { $sum: { $cond: [{ $in: ["Printed", "$statusHistory.status"] }, 1, 0] } },
          declined: { $sum: { $cond: [{ $in: ["Declined", "$statusHistory.status"] }, 1, 0] } }
        }
      }
    ]),
    AnalyticsEvent.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 }, sessions: { $addToSet: "$sessionId" } } }
    ]),
    AnalyticsEvent.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 6 * 86400000) } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, visits: { $sum: { $cond: [{ $eq: ["$type", "visit"] }, 1, 0] } }, clicks: { $sum: { $cond: [{ $eq: ["$type", "click"] }, 1, 0] } } } },
      { $sort: { _id: 1 } }
    ])
  ]);

  const eventSummary = Object.fromEntries(events.map((item) => [item._id, item]));
  return {
    orders: orders[0] || { total: 0, paid: 0, amountPaid: 0, approved: 0, printed: 0, declined: 0 },
    visits: eventSummary.visit?.sessions.length || 0,
    clicks: eventSummary.click?.count || 0,
    daily
  };
}

module.exports = { recordEvent, getAnalytics };