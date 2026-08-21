const express = require('express');
const unitController = require('../controllers/unit.controller');

const router = express.Router();

router.get('/:id', unitController.getById);
router.patch('/:id', unitController.update);
router.delete('/:id', unitController.remove);

module.exports = router;
