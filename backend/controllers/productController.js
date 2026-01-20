/**
 * Product Controller
 * Handles product CRUD operations
 */

const Product = require('../models/Product');
const { validationResult } = require('express-validator');

/**
 * @desc    Get all products with filtering, sorting, pagination
 * @route   GET /api/products
 * @access  Public
 */
const getProducts = async (req, res, next) => {
    try {
        // Build query
        let query = {};

        // Category filter
        if (req.query.category) {
            query.category = req.query.category;
        }

        // Price range filter
        if (req.query.minPrice || req.query.maxPrice) {
            query.price = {};
            if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
        }

        // Text search
        if (req.query.search) {
            query.$text = { $search: req.query.search };
        }

        // Brand filter
        if (req.query.brand) {
            query.brand = new RegExp(req.query.brand, 'i');
        }

        // Featured products only
        if (req.query.featured === 'true') {
            query.featured = true;
        }

        // In stock only
        if (req.query.inStock === 'true') {
            query.stock = { $gt: 0 };
        }

        // Build sort
        let sortBy = {};
        if (req.query.sort) {
            switch (req.query.sort) {
                case 'price_asc':
                    sortBy.price = 1;
                    break;
                case 'price_desc':
                    sortBy.price = -1;
                    break;
                case 'rating':
                    sortBy.ratings = -1;
                    break;
                case 'newest':
                    sortBy.createdAt = -1;
                    break;
                case 'name':
                    sortBy.name = 1;
                    break;
                default:
                    sortBy.createdAt = -1;
            }
        } else {
            sortBy.createdAt = -1;
        }

        // Pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        // Execute query
        const products = await Product.find(query)
            .sort(sortBy)
            .skip(skip)
            .limit(limit);

        // Get total count
        const total = await Product.countDocuments(query);

        res.json({
            success: true,
            count: products.length,
            total,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            products
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get single product by ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('reviews.user', 'name avatar');

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        res.json({
            success: true,
            product
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Create new product
 * @route   POST /api/products
 * @access  Private/Admin
 */
const createProduct = async (req, res, next) => {
    try {
        // Check validation
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        // Add createdBy
        req.body.createdBy = req.user.id;

        // Set default image if not provided
        if (!req.body.images || req.body.images.length === 0) {
            req.body.images = ['default-product.png'];
        }

        const product = await Product.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Update product
 * @route   PUT /api/products/:id
 * @access  Private/Admin
 */
const updateProduct = async (req, res, next) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Private/Admin
 */
const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        await product.deleteOne();

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Get product categories
 * @route   GET /api/products/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
    try {
        const categories = [
            'Electronics',
            'Clothing',
            'Home & Kitchen',
            'Books',
            'Sports',
            'Beauty',
            'Toys',
            'Grocery',
            'Other'
        ];

        res.json({
            success: true,
            categories
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @desc    Add product review
 * @route   POST /api/products/:id/reviews
 * @access  Private
 */
const addReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Check if user already reviewed
        const alreadyReviewed = product.reviews.find(
            review => review.user.toString() === req.user.id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({
                success: false,
                error: 'You have already reviewed this product'
            });
        }

        // Add review
        const review = {
            user: req.user.id,
            name: req.user.name,
            rating: Number(rating),
            comment
        };

        product.reviews.push(review);
        product.numReviews = product.reviews.length;

        // Calculate average rating
        product.ratings = product.reviews.reduce((acc, item) => acc + item.rating, 0)
            / product.reviews.length;

        await product.save();

        res.status(201).json({
            success: true,
            message: 'Review added successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getCategories,
    addReview
};
