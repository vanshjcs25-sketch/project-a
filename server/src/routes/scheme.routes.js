const express = require('express');
const { getSchemes, getSchemeById } = require('../controllers/scheme.controller');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.get('/', getSchemes);
router.get('/:id', getSchemeById);

module.exports = router;
