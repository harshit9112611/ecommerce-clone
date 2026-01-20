/**
 * Product Routes
 * Routes for product operations
 */

const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

// Import controller
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getCategories,
    addReview
} = require('../controllers/productController');

// Import middleware
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

// ===================
// VALIDATION RULES
// ===================

const productValidation = [
    body('name')
        .trim()
        .notEmpty().withMessage('Product name is required')
        .isLength({ max: 200 }).withMessage('Name cannot exceed 200 characters'),
    body('description')
        .notEmpty().withMessage('Description is required'),
    body('price')
        .notEmpty().withMessage('Price is required')
        .isNumeric().withMessage('Price must be a number')
        .custom(value => value >= 0).withMessage('Price cannot be negative'),
    body('category')
        .notEmpty().withMessage('Category is required'),
    body('stock')
        .optional()
        .isNumeric().withMessage('Stock must be a number')
];

const reviewValidation = [
    body('rating')
        .notEmpty().withMessage('Rating is required')
        .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment')
        .notEmpty().withMessage('Comment is required')
        .isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters')
];

// ===================
// PUBLIC ROUTES
// ===================

// Get all products (with filters)
router.get('/', getProducts);

// Get categories list
router.get('/categories', getCategories);

// Get single product
router.get('/:id', getProduct);

// ===================
// PROTECTED ROUTES
// ===================

// Add review
router.post('/:id/reviews', protect, reviewValidation, addReview);

// ===================
// ADMIN ROUTES
// ===================

// Create product
router.post('/', protect, adminOnly, productValidation, createProduct);

// Update product
router.put('/:id', protect, adminOnly, updateProduct);

// Delete product
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
