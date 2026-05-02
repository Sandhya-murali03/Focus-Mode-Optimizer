const express = require('express');
const router = express.Router();
const { createSchedule, getSchedules, updateSchedule, deleteSchedule, toggleComplete } = require('../controllers/schedulerController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createSchedule);
router.get('/', getSchedules);
router.put('/:id', updateSchedule);
router.delete('/:id', deleteSchedule);
router.patch('/:id/toggle', toggleComplete);

module.exports = router;
