const express = require('express');
const router = express.Router();
const { startSession, endSession, getHistory, getActiveSession, logDistraction } = require('../controllers/focusController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/start', startSession);
router.post('/end', endSession);
router.post('/distraction', logDistraction);
router.get('/history', getHistory);
router.get('/active', getActiveSession);

module.exports = router;
