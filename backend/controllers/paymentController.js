/**
 * Payment Controller
 * Handles Stripe payment processing
 */

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const Cart = require('../models/Cart');

/**
 * @desc    Create payment intent
 * @route   POST /api/payment/create-intent
 * @access  Private
 */
const createPaymentIntent = async (req, res, next) => {
    try {
        const { orderId } = req.body;

        // Find order
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        // Check ownership
        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized'
            });
        }

        // Check if already paid
        if (order.paymentInfo.status === 'completed') {
            return res.status(400).json({
                success: false,
                error: 'Order already paid'
            });
        }

        // Create Stripe payment intent
        // Amount is in paise (smallest currency unit for INR)
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(order.totalPrice * 100),
            currency: 'inr',
            metadata: {
                orderId: order._id.toString(),
                userId: req.user.id
            },
            description: `Order ${order.orderNumber} - E-Commerce Store`
        });

        res.json({
            success: true,
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id,
            amount: order.totalPrice
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Confirm payment after Stripe success
 * @route   POST /api/payment/confirm
 * @access  Private
 */
const confirmPayment = async (req, res, next) => {
    try {
        const { orderId, paymentIntentId } = req.body;

        // Find order
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        // Verify payment with Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status === 'succeeded') {
            // Update order payment status
            order.paymentInfo.status = 'completed';
            order.paymentInfo.transactionId = paymentIntentId;
            order.paymentInfo.paidAt = Date.now();
            order.orderStatus = 'confirmed';

            await order.save();

            res.json({
                success: true,
                message: 'Payment confirmed successfully',
                order
            });
        } else {
            return res.status(400).json({
                success: false,
                error: 'Payment not completed'
            });
        }
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Handle payment failure
 * @route   POST /api/payment/failed
 * @access  Private
 */
const paymentFailed = async (req, res, next) => {
    try {
        const { orderId } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        // Update payment status
        order.paymentInfo.status = 'failed';
        await order.save();

        res.json({
            success: true,
            message: 'Payment failure recorded',
            order
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get Stripe publishable key
 * @route   GET /api/payment/config
 * @access  Public
 */
const getStripeConfig = async (req, res, next) => {
    try {
        res.json({
            success: true,
            publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Process Cash on Delivery order
 * @route   POST /api/payment/cod
 * @access  Private
 */
const processCOD = async (req, res, next) => {
    try {
        const { orderId } = req.body;

        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        // Check ownership
        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                error: 'Not authorized'
            });
        }

        // Update for COD
        order.paymentInfo.method = 'cod';
        order.paymentInfo.status = 'pending';
        order.orderStatus = 'confirmed';

        await order.save();

        res.json({
            success: true,
            message: 'COD order confirmed',
            order
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPaymentIntent,
    confirmPayment,
    paymentFailed,
    getStripeConfig,
    processCOD
};
