const pool = require('../db/postgres');
const ApiError = require('../lib/ApiError');

const UPDATABLE_FIELDS = [
  'name',
  'address_line1',
  'address_line2',
  'city',
  'state_region',
  'postal_code',
  'country',
  'property_type',
  'year_built',
  'notes',
];

async function createProperty(data) {
  const {
    landlord_id,
    name = null,
    address_line1,
    address_line2 = null,
    city,
    state_region = null,
    postal_code = null,
    country = 'Uzbekistan',
    property_type = 'apartment_building',
    year_built = null,
    notes = null,
  } = data;

  if (!landlord_id) throw new ApiError(400, 'landlord_id is required');
  if (!address_line1) throw new ApiError(400, 'address_line1 is required');
  if (!city) throw new ApiError(400, 'city is required');

  const { rows } = await pool.query(
    `INSERT INTO properties
      (landlord_id, name, address_line1, address_line2, city, state_region, postal_code, country, property_type, year_built, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING *`,
    [
      landlord_id,
      name,
      address_line1,
      address_line2,
      city,
      state_region,
      postal_code,
      country,
      property_type,
      year_built,
      notes,
    ]
  );
  return rows[0];
}

async function listProperties() {
  const { rows } = await pool.query(
    `SELECT * FROM properties ORDER BY created_at DESC`
  );
  return rows;
}

async function getPropertyById(id) {
  const { rows } = await pool.query(`SELECT * FROM properties WHERE id = $1`, [id]);
  if (!rows[0]) throw new ApiError(404, `Property ${id} not found`);
  return rows[0];
}

async function updateProperty(id, data) {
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

  if (updates.length === 0) return getPropertyById(id);

  values.push(id);
  const { rows } = await pool.query(
    `UPDATE properties SET ${updates.join(', ')} WHERE id = $${i} RETURNING *`,
    values
  );
  if (!rows[0]) throw new ApiError(404, `Property ${id} not found`);
  return rows[0];
}

async function deleteProperty(id) {
  // ON DELETE CASCADE means this also removes every unit on the property,
  // and every lease on those units. Controller is responsible for making
  // sure the client confirmed that before calling this.
  const { rows } = await pool.query(
    `DELETE FROM properties WHERE id = $1 RETURNING id`,
    [id]
  );
  if (!rows[0]) throw new ApiError(404, `Property ${id} not found`);
  return rows[0];
}

module.exports = {
  createProperty,
  listProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
};
