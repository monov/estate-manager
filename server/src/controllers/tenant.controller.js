const asyncHandler = require('../lib/asyncHandler');
const tenantService = require('../services/tenant.service');

const create = asyncHandler(async (req, res) => {
  const tenant = await tenantService.createTenant(req.body);
  res.status(201).json(tenant);
});

const list = asyncHandler(async (req, res) => {
  const tenants = await tenantService.listTenants();
  res.json(tenants);
});

const getById = asyncHandler(async (req, res) => {
  const tenant = await tenantService.getTenantById(req.params.id);
  res.json(tenant);
});

const update = asyncHandler(async (req, res) => {
  const tenant = await tenantService.updateTenant(req.params.id, req.body);
  res.json(tenant);
});

const remove = asyncHandler(async (req, res) => {
  await tenantService.deleteTenant(req.params.id);
  res.status(204).send();
});

module.exports = { create, list, getById, update, remove };
