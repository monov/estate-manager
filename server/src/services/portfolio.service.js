const pool = require('../db/postgres');

async function getPortfolio() {
  const unitsResult = await pool.query(
    `SELECT * FROM v_portfolio_units ORDER BY address, unit_number`
  );

  const summaryResult = await pool.query(`
    SELECT
      COUNT(*)::int AS total_units,
      COUNT(*) FILTER (WHERE is_occupied)::int AS occupied_units,
      COUNT(*) FILTER (WHERE NOT is_occupied)::int AS vacant_units
    FROM v_portfolio_units
  `);

  const units = unitsResult.rows.map((row) => ({
    id: row.unit_id,
    unitNumber: row.unit_number,
    address: row.address,
    isOccupied: row.is_occupied,
    tenant: row.tenant_id
      ? { id: row.tenant_id, name: row.tenant_name, phone: row.tenant_phone }
      : null,
    rent:
      row.rent !== null
        ? { amount: Number(row.rent), currency: row.currency }
        : null,
  }));

  const summary = summaryResult.rows[0];

  return {
    summary: {
      totalUnits: summary.total_units,
      occupiedUnits: summary.occupied_units,
      vacantUnits: summary.vacant_units,
    },
    units,
  };
}

module.exports = { getPortfolio };
