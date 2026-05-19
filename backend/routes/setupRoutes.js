const express = require('express');
const router = express.Router();
const setupController = require('../controllers/setupController');

router.get('/', setupController.getSetup);
router.put('/', setupController.updateSetup);

module.exports = router;
