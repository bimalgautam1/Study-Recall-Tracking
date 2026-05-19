const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/summary', dashboardController.getSummary);
router.get('/subjects', dashboardController.getSubjectsStats);
router.get('/priority', dashboardController.getPriorityStats);
router.get('/review-states', dashboardController.getReviewStateStats);

module.exports = router;
