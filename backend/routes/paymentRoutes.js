/**
 * Payment Routes
 * Routes for payment processing
 */

const express = require('express');
const router = express.Router();

// Import controller
const {
    createPaymentIntent,
    confirmPayment,
    paymentFailed,
    getStripeConfig,
    processCOD
} = require('../controllers/paymentController');

// Import middleware
const { protect } = require('../middleware/auth');

// ===================
// PUBLIC ROUTES
// ===================

// Get Stripe config
router.get('/config', getStripeConfig);

// ===================
// PROTECTED ROUTES
// ===================

// Create payment intent
router.post('/create-intent', protect, createPaymentIntent);

// Confirm payment
router.post('/confirm', protect, confirmPayment);

// Handle payment failure
router.post('/failed', protect, paymentFailed);

// Process COD order
router.post('/cod', protect, processCOD);

module.exports = router;
