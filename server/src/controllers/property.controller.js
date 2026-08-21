const asyncHandler = require('../lib/asyncHandler');
const propertyService = require('../services/property.service');

const create = asyncHandler(async (req, res) => {
  const property = await propertyService.createProperty(req.body);
  res.status(201).json(property);
});

const list = asyncHandler(async (req, res) => {
  const properties = await propertyService.listProperties();
  res.json(properties);
});

const getById = asyncHandler(async (req, res) => {
  const property = await propertyService.getPropertyById(req.params.id);
  res.json(property);
});

const update = asyncHandler(async (req, res) => {
  const property = await propertyService.updateProperty(req.params.id, req.body);
  res.json(property);
});

const remove = asyncHandler(async (req, res) => {
  await propertyService.deleteProperty(req.params.id);
  res.status(204).send();
});

module.exports = { create, list, getById, update, remove };
