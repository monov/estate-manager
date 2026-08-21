const express = require('express');
const propertyController = require('../controllers/property.controller');
const unitController = require('../controllers/unit.controller');

const router = express.Router();

router.post('/', propertyController.create);
router.get('/', propertyController.list);
router.get('/:id', propertyController.getById);
router.patch('/:id', propertyController.update);
router.delete('/:id', propertyController.remove);

// Units are created/listed in the context of their property, per the
// database relationship (units.property_id).
router.post('/:propertyId/units', unitController.create);
router.get('/:propertyId/units', unitController.listForProperty);

module.exports = router;
