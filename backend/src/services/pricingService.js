let pricing = require("../config/pricing");

function calculatePrice(requirements) {
  const pages = Math.max(Number(requirements.pages) || 1, 1);
  const copies = Math.max(Number(requirements.copies) || 1, 1);
  const perPage = requirements.printType === "color" ? pricing.colorPerPage : pricing.blackWhitePerPage;
  const paperMultiplier = requirements.paperSize === "A3" ? pricing.a3Multiplier : 1;
  const sideMultiplier = requirements.sides === "double" ? pricing.doubleSideDiscount : 1;
  let total = pages * copies * perPage * paperMultiplier * sideMultiplier;
  if (requirements.binding) total += pricing.binding;
  if (requirements.passportPhoto) total += pricing.passportPhoto;
  return Math.round(total);
}

function getPricing() {
  return pricing;
}

function updatePricing(nextPricing) {
  pricing = { ...pricing, ...nextPricing };
  return pricing;
}

module.exports = { calculatePrice, getPricing, updatePricing };
