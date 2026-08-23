const { getPricing, updatePricing } = require("../services/pricingService");

function readPricing(_req, res) {
  res.json(getPricing());
}

function savePricing(req, res) {
  const allowed = ["blackWhitePerPage", "colorPerPage", "a3Multiplier", "doubleSideDiscount", "binding", "passportPhoto"];
  const next = {};
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) next[key] = Number(req.body[key]);
  });
  res.json(updatePricing(next));
}

module.exports = { readPricing, savePricing };
