const asyncHandler = require('../lib/asyncHandler');
const portfolioService = require('../services/portfolio.service');

const get = asyncHandler(async (req, res) => {
  const portfolio = await portfolioService.getPortfolio();
  res.json(portfolio);
});

module.exports = { get };
