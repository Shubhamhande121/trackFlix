const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');
const authMiddleware = require('../middleware/authMiddleware'); // ✅ Fixed

// ============================================
// Public Routes (No authentication required)
// ============================================
router.post('/register', vendorController.registerVendor);
router.post('/login', vendorController.loginVendor);

// ============================================
// Protected Routes (Authentication required)
// ============================================
router.get('/profile', authMiddleware, vendorController.getVendorProfile);

// ============================================
// Public/Admin Routes (can be protected later)
// ============================================
router.get('/', vendorController.getAllVendors);
router.get('/stats/all', vendorController.getVendorStats);
router.get('/:id', vendorController.getVendorById);
router.put('/:id/status', vendorController.updateVendorStatus);
router.delete('/:id', vendorController.deleteVendor);

module.exports = router;