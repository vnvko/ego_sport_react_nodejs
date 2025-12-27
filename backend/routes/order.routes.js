const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Create order
router.post('/', orderController.createOrder);

// Get user orders
router.get('/my-orders', orderController.getMyOrders);

// Get single order
router.get('/:id', orderController.getOrder);

// Cancel order
router.put('/:id/cancel', orderController.cancelOrder);

module.exports = router;