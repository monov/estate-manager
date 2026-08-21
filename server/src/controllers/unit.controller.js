const asyncHandler = require('../lib/asyncHandler');
const unitService = require('../services/unit.service');

const create = asyncHandler(async (req, res) => {
  const unit = await unitService.createUnit(req.params.propertyId, req.body);
  res.status(201).json(unit);
});

const listForProperty = asyncHandler(async (req, res) => {
  const units = await unitService.listUnitsForProperty(req.params.propertyId);
  res.json(units);
});

const getById = asyncHandler(async (req, res) => {
  const unit = await unitService.getUnitById(req.params.id);
  res.json(unit);
});

const update = asyncHandler(async (req, res) => {
  const unit = await unitService.updateUnit(req.params.id, req.body);
  res.json(unit);
});

const remove = asyncHandler(async (req, res) => {
  await unitService.deleteUnit(req.params.id);
  res.status(204).send();
});

module.exports = { create, listForProperty, getById, update, remove };
