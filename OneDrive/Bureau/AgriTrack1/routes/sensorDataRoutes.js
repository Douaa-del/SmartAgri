const express = require('express');
const router = express.Router();
const { addData, getData } = require('../controllers/sensorDataController');

router.post('/', addData);
router.get('/', getData);

module.exports = router;
