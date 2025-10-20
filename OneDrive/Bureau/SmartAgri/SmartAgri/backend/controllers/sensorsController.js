// controllers/sensorsController.js
const Sensor = require('../models/Sensor');

// GET /sensors
const getSensors = async (req, res) => {
  try {
    const sensors = await Sensor.find(); // ou filtrer par utilisateur si besoin
    res.json(sensors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// POST /sensors
const addSensor = async (req, res) => {
  try {
    const { fieldId, type, name, value } = req.body;

    if (!fieldId || !type  || !name || value === undefined) {
      return res.status(400).json({ error: "Tous les champs sont obligatoires" });
    }

    const sensor = new Sensor({
      fieldId,
      name,
      type,
      value
    });

    await sensor.save();
    res.status(201).json(sensor);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getSensors, addSensor };
