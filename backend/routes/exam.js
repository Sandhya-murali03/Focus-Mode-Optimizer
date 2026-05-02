const express = require('express');
const router = express.Router();
const { createExam, getExams, updateExam, deleteExam, updateStudyPlanItem } = require('../controllers/examController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createExam);
router.get('/', getExams);
router.put('/:id', updateExam);
router.delete('/:id', deleteExam);
router.patch('/:id/plan', updateStudyPlanItem);

module.exports = router;
