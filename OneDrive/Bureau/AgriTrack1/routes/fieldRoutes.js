const express = require('express');
const router = express.Router();
const { createField, getMyFields, updateField, deleteField } = require('../controllers/fieldController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createField);
router.get('/', auth, getMyFields);
router.put('/:id', auth, updateField);
router.delete('/:id', auth, deleteField);

module.exports = router;
