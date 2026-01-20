/**
 * Cart Routes
 * Routes for shopping cart operations
 */

const express = require('express');
const router = express.Router();

// Import controller
const {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
} = require('../controllers/cartController');

// Import middleware
const { protect } = require('../middleware/auth');

// All cart routes require authentication
router.use(protect);

// ===================
// ROUTES
// ===================

// Get user's cart
router.get('/', getCart);

// Add item to cart
router.post('/', addToCart);

// Update item quantity
router.put('/:itemId', updateCartItem);

// Remove item from cart
router.delete('/:itemId', removeFromCart);

// Clear entire cart
router.delete('/', clearCart);

module.exports = router;
