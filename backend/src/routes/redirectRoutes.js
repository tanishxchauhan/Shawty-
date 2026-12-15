const express = require('express');
const router = express.Router();
const { handleRedirect, handleUnlock } = require('../controllers/redirectController');

router.get('/:shortCode', handleRedirect);
router.post('/:shortCode/unlock', handleUnlock);

module.exports = router;
