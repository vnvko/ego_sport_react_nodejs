const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');

// ============ NEWS (Public) ============
router.get('/news', contentController.getAllNews);
router.get('/news/:id', contentController.getNewsById);

// Subscribe to newsletter
router.post('/subscribe', contentController.subscribe);

// ============ PROMOTIONS (Public) ============
router.get('/promotions', contentController.getAllPromotions);

// ============ SETTINGS (Public) ============
router.get('/settings', contentController.getSettings);

module.exports = router;
