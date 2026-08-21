const pool = require('../db/postgres');
const ApiError = require('../lib/ApiError');

const UPDATABLE_FIELDS = [
  'unit_number',
  'floor',
  'bedrooms',
  'bathrooms',
  'square_footage',
  'base_rent',
  'currency',
  'notes',
];

async function assertPropertyExists(propertyId) {
  const { rows } = await pool.query(`SELECT id FROM properties WHERE id = $1`, [
    propertyId,
  ]);
  if (!rows[0]) throw new ApiError(404, `Property ${propertyId} not found`);
}

async function createUnit(propertyId, data) {
  const {
    unit_number,
    floor = null,
    bedrooms = null,
    bathrooms = null,
    square_footage = null,
    base_rent = null,
    currency = 'USD',
    notes = null,
  } = data;

  if (!unit_number) throw new ApiError(400, 'unit_number is required');

  // Fail with a clear 404 rather than letting the insert bounce off the
  // foreign key with a less readable Postgres error.
  await assertPropertyExists(propertyId);

  const { rows } = await pool.query(
    `INSERT INTO units
      (property_id, unit_number, floor, bedrooms, bathrooms, square_footage, base_rent, currency, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING *`,
    [propertyId, unit_number, floor, bedrooms, bathrooms, square_footage, base_rent, currency, notes]
  );
  return rows[0];
}

async function listUnitsForProperty(propertyId) {
  await assertPropertyExists(propertyId);
  const { rows } = await pool.query(
    `SELECT * FROM units WHERE property_id = $1 ORDER BY unit_number`,
    [propertyId]
  );
  return rows;
}

async function getUnitById(id) {
  const { rows } = await pool.query(`SELECT * FROM units WHERE id = $1`, [id]);
  if (!rows[0]) throw new ApiError(404, `Unit ${id} not found`);
  return rows[0];
}

async function updateUnit(id, data) {
  const updates = [];
  const values = [];
  let i = 1;

  for (const field of UPDATABLE_FIELDS) {
    if (data[field] !== undefined) {
      updates.push(`${field} = $${i}`);
      values.push(data[field]);
      i++;
    }
  }

  if (updates.length === 0) return getUnitById(id);

  values.push(id);
  const { rows } = await pool.query(
    `UPDATE units SET ${updates.join(', ')} WHERE id = $${i} RETURNING *`,
    values
  );
  if (!rows[0]) throw new ApiError(404, `Unit ${id} not found`);
  return rows[0];
}

async function deleteUnit(id) {
  // ON DELETE CASCADE removes lease history for this unit too.
  const { rows } = await pool.query(`DELETE FROM units WHERE id = $1 RETURNING id`, [
    id,
  ]);
  if (!rows[0]) throw new ApiError(404, `Unit ${id} not found`);
  return rows[0];
}

module.exports = {
  createUnit,
  listUnitsForProperty,
  getUnitById,
  updateUnit,
  deleteUnit,
};
