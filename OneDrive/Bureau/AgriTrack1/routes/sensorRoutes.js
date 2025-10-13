const express = require('express');
const router = express.Router();
const { createSensor, getSensorsByField, deleteSensor } = require('../controllers/sensorController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createSensor);
router.get('/:fieldId', auth, getSensorsByField);
router.delete('/:sensorId', auth, deleteSensor);

module.exports = router;
