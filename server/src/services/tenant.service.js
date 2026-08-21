const pool = require('../db/postgres');
const ApiError = require('../lib/ApiError');

const UPDATABLE_FIELDS = [
  'first_name',
  'last_name',
  'email',
  'phone',
  'national_id',
  'emergency_contact_name',
  'emergency_contact_phone',
  'notes',
];

async function createTenant(data) {
  const {
    first_name,
    last_name,
    email = null,
    phone = null,
    national_id = null,
    emergency_contact_name = null,
    emergency_contact_phone = null,
    notes = null,
  } = data;

  if (!first_name) throw new ApiError(400, 'first_name is required');
  if (!last_name) throw new ApiError(400, 'last_name is required');

  const { rows } = await pool.query(
    `INSERT INTO tenants
      (first_name, last_name, email, phone, national_id, emergency_contact_name, emergency_contact_phone, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING *`,
    [first_name, last_name, email, phone, national_id, emergency_contact_name, emergency_contact_phone, notes]
  );
  return rows[0];
}

async function listTenants() {
  const { rows } = await pool.query(
    `SELECT * FROM tenants ORDER BY last_name, first_name`
  );
  return rows;
}

async function getTenantById(id) {
  const { rows } = await pool.query(`SELECT * FROM tenants WHERE id = $1`, [id]);
  if (!rows[0]) throw new ApiError(404, `Tenant ${id} not found`);
  return rows[0];
}

async function updateTenant(id, data) {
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

  if (updates.length === 0) return getTenantById(id);

  values.push(id);
  const { rows } = await pool.query(
    `UPDATE tenants SET ${updates.join(', ')} WHERE id = $${i} RETURNING *`,
    values
  );
  if (!rows[0]) throw new ApiError(404, `Tenant ${id} not found`);
  return rows[0];
}

async function deleteTenant(id) {
  // leases.tenant_id is ON DELETE RESTRICT -- Postgres will reject this
  // with a 23503 (caught in errorHandler as a 400) if the tenant has any
  // lease history. That's deliberate: it stops you from silently losing
  // who used to live somewhere.
  const { rows } = await pool.query(`DELETE FROM tenants WHERE id = $1 RETURNING id`, [
    id,
  ]);
  if (!rows[0]) throw new ApiError(404, `Tenant ${id} not found`);
  return rows[0];
}

module.exports = {
  createTenant,
  listTenants,
  getTenantById,
  updateTenant,
  deleteTenant,
};
