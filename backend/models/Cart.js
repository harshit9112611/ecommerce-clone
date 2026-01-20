/**
 * Cart Model
 * Mongoose schema for user shopping carts
 */

const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1'],
        default: 1
    },
    price: {
        type: Number,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    image: {
        type: String
    }
});

const CartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // One cart per user
    },
    items: [CartItemSchema],
    totalItems: {
        type: Number,
        default: 0
    },
    totalPrice: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// ===================
// METHODS
// ===================

// Calculate totals before saving
CartSchema.pre('save', function (next) {
    // Calculate total items
    this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0);

    // Calculate total price
    this.totalPrice = this.items.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);

    // Round to 2 decimal places
    this.totalPrice = Math.round(this.totalPrice * 100) / 100;

    next();
});

// Add item to cart
CartSchema.methods.addItem = async function (product, quantity = 1) {
    // Check if item already exists in cart
    const existingItemIndex = this.items.findIndex(
        item => item.product.toString() === product._id.toString()
    );

    if (existingItemIndex > -1) {
        // Update quantity if item exists
        this.items[existingItemIndex].quantity += quantity;
    } else {
        // Add new item
        this.items.push({
            product: product._id,
            quantity,
            price: product.price,
            name: product.name,
            image: product.images[0] || 'default-product.png'
        });
    }

    return this.save();
};

// Remove item from cart
CartSchema.methods.removeItem = async function (productId) {
    this.items = this.items.filter(
        item => item.product.toString() !== productId.toString()
    );
    return this.save();
};

// Update item quantity
CartSchema.methods.updateItemQuantity = async function (productId, quantity) {
    const itemIndex = this.items.findIndex(
        item => item.product.toString() === productId.toString()
    );

    if (itemIndex > -1) {
        if (quantity <= 0) {
            // Remove item if quantity is 0 or less
            this.items.splice(itemIndex, 1);
        } else {
            this.items[itemIndex].quantity = quantity;
        }
    }

    return this.save();
};

// Clear entire cart
CartSchema.methods.clearCart = async function () {
    this.items = [];
    return this.save();
};

module.exports = mongoose.model('Cart', CartSchema);
