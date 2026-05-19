const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');

router.get('/sixty-day-view', calendarController.getSixtyDayView);

module.exports = router;
