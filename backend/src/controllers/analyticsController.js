const { getAnalytics, recordEvent } = require("../services/analyticsService");

async function trackEvent(req, res) {
  await recordEvent(req.body || {});
  res.status(202).json({ ok: true });
}

async function adminAnalytics(_req, res) {
  res.json(await getAnalytics());
}

module.exports = { trackEvent, adminAnalytics };