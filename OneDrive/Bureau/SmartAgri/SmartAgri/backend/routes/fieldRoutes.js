const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getFields, createField, updateField, deleteField } = require('../controllers/fieldsController');

router.use(protect);
router.get('/', getFields);
router.post('/', createField);
router.put('/:id', updateField);
router.delete('/:id', deleteField);

module.exports = router;
