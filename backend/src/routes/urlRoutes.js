const express = require('express');
const router = express.Router();
const { shortenUrl, getMyUrls, updateUrl, toggleUrl, deleteUrl } = require('../controllers/urlController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

router.post('/', optionalAuth, shortenUrl);
router.get('/', protect, getMyUrls);
router.put('/:id', protect, updateUrl);
router.patch('/:id/toggle', protect, toggleUrl);
router.delete('/:id', protect, deleteUrl);

module.exports = router;
