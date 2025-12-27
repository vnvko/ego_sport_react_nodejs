const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { upload, handleUploadError } = require('../middleware/upload');

// All routes require authentication and admin role
router.use(auth);
router.use(admin);

// ============ DASHBOARD ============
router.get('/dashboard', adminController.getDashboardStats);

// ============ UTILITIES ============
// Generate slug from text
router.post('/generate-slug', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({
      success: false,
      message: 'Text is required'
    });
  }
  const { generateSlug } = require('../utils/validateInput');
  res.json({
    success: true,
    slug: generateSlug(text)
  });
});

// ============ PRODUCTS ============
router.get('/products', adminController.getAllProducts);
router.get('/products/:id', adminController.getProductById);
router.post('/products', 
  upload.array('images', 5), 
  handleUploadError,
  adminController.createProduct
);
router.put('/products/:id', 
  upload.array('images', 5), 
  handleUploadError,
  adminController.updateProduct
);
router.delete('/products/:id', adminController.deleteProduct);

// ============ CATEGORIES ============
router.get('/categories', adminController.getAllCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// ============ ORDERS ============
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id/status', adminController.updateOrderStatus);
router.delete('/orders/:id', adminController.deleteOrder);

// ============ USERS ============
router.get('/users', adminController.getAllUsers);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// ============ NEWS ============
router.get('/news', adminController.getAllNews);
router.get('/news/:id', adminController.getNewsById);
router.post('/news', 
  upload.single('image'), 
  handleUploadError,
  adminController.createNews
);
router.put('/news/:id', 
  upload.single('image'), 
  handleUploadError,
  adminController.updateNews
);
router.delete('/news/:id', adminController.deleteNews);

// ============ PROMOTIONS ============
router.get('/promotions', adminController.getAllPromotions);
router.get('/promotions/:id', adminController.getPromotionById);
router.post('/promotions', 
  upload.single('image'), 
  handleUploadError,
  adminController.createPromotion
);
router.put('/promotions/:id', 
  upload.single('image'), 
  handleUploadError,
  adminController.updatePromotion
);
router.delete('/promotions/:id', adminController.deletePromotion);

// ============ SETTINGS ============
router.get('/settings', adminController.getAllSettings);
router.put('/settings', adminController.updateSettings);

module.exports = router;