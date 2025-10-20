// routes/sensors.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getSensors, addSensor } = require('../controllers/sensorsController');

// Appliquer le middleware JWT à toutes les routes
router.use(protect);

// GET /sensors -> liste toutes les données de capteurs
router.get('/', getSensors);

// POST /sensors -> ajoute une nouvelle donnée de capteur
router.post('/', addSensor);

module.exports = router;
