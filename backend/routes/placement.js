const express = require('express');
const router = express.Router();
const { createPlacement, getPlacement, updateProgress } = require('../controllers/placementController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createPlacement);
router.get('/', getPlacement);
router.patch('/progress', updateProgress);

module.exports = router;
