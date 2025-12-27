const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Get featured products
router.get('/featured', productController.getFeaturedProducts);

// Get new arrivals
router.get('/new-arrivals', productController.getNewArrivals);

// Get best sellers
router.get('/best-sellers', productController.getBestSellers);

// Search products
router.get('/search', productController.searchProducts);

// Get related products
router.get('/:id/related', productController.getRelatedProducts);

// Get all products
router.get('/', productController.getAllProducts);

// Get single product
router.get('/:id', productController.getProduct);

module.exports = router;