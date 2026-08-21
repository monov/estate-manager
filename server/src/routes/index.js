const express = require('express');
const pool = require('../db/postgres');
const propertyRoutes = require('./property.routes');
const unitRoutes = require('./unit.routes');
const tenantRoutes = require('./tenant.routes');
const portfolioRoutes = require('./portfolio.routes');

const router = express.Router();

router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

router.use('/properties', propertyRoutes);
router.use('/units', unitRoutes);
router.use('/tenants', tenantRoutes);
router.use('/portfolio', portfolioRoutes);

module.exports = router;
