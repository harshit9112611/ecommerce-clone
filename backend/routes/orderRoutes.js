/**
 * Order Routes
 * Routes for order operations
 */

const express = require('express');
const router = express.Router();

// Import controller
const {
    createOrder,
    getMyOrders,
    getOrder,
    getAllOrders,
    updateOrderStatus,
    cancelOrder
} = require('../controllers/orderController');

// Import middleware
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

// All routes require authentication
router.use(protect);

// ===================
// USER ROUTES
// ===================

// Get user's orders
router.get('/', getMyOrders);

// Create order
router.post('/', createOrder);

// Get single order
router.get('/:id', getOrder);

// Cancel order
router.put('/:id/cancel', cancelOrder);

// ===================
// ADMIN ROUTES
// ===================

// Get all orders (Admin)
router.get('/admin/all', adminOnly, getAllOrders);

// Update order status (Admin)
router.put('/:id', adminOnly, updateOrderStatus);

module.exports = router;
