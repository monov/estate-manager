const express = require('express');
const tenantController = require('../controllers/tenant.controller');

const router = express.Router();

router.post('/', tenantController.create);
router.get('/', tenantController.list);
router.get('/:id', tenantController.getById);
router.patch('/:id', tenantController.update);
router.delete('/:id', tenantController.remove);

module.exports = router;
