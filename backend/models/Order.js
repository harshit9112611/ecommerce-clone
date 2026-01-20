/**
 * Order Model
 * Mongoose schema for orders
 */

const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    image: {
        type: String
    }
});

const OrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    items: [OrderItemSchema],
    shippingAddress: {
        fullName: {
            type: String,
            required: [true, 'Please provide full name']
        },
        address: {
            type: String,
            required: [true, 'Please provide address']
        },
        city: {
            type: String,
            required: [true, 'Please provide city']
        },
        state: {
            type: String,
            required: [true, 'Please provide state']
        },
        pincode: {
            type: String,
            required: [true, 'Please provide pincode']
        },
        phone: {
            type: String,
            required: [true, 'Please provide phone number']
        }
    },
    paymentInfo: {
        method: {
            type: String,
            enum: ['stripe', 'razorpay', 'cod'],
            required: true
        },
        transactionId: {
            type: String
        },
        status: {
            type: String,
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: 'pending'
        },
        paidAt: {
            type: Date
        }
    },
    itemsPrice: {
        type: Number,
        required: true,
        default: 0
    },
    taxPrice: {
        type: Number,
        required: true,
        default: 0
    },
    shippingPrice: {
        type: Number,
        required: true,
        default: 0
    },
    totalPrice: {
        type: Number,
        required: true,
        default: 0
    },
    orderStatus: {
        type: String,
        enum: ['processing', 'confirmed', 'shipped', 'delivered', 'cancelled'],
        default: 'processing'
    },
    deliveredAt: {
        type: Date
    },
    cancelledAt: {
        type: Date
    },
    notes: {
        type: String,
        maxlength: 500
    }
}, {
    timestamps: true
});

// ===================
// INDEXES
// ===================

// Index for user's orders
OrderSchema.index({ user: 1, createdAt: -1 });

// Index for order status filtering (admin)
OrderSchema.index({ orderStatus: 1 });

// Index for payment status
OrderSchema.index({ 'paymentInfo.status': 1 });

// ===================
// VIRTUALS
// ===================

// Get order number (formatted ID)
OrderSchema.virtual('orderNumber').get(function () {
    return `ORD-${this._id.toString().slice(-8).toUpperCase()}`;
});

// Include virtuals in JSON output
OrderSchema.set('toJSON', { virtuals: true });
OrderSchema.set('toObject', { virtuals: true });

// ===================
// METHODS
// ===================

// Calculate prices
OrderSchema.methods.calculatePrices = function () {
    // Calculate items price
    this.itemsPrice = this.items.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);

    // Tax (18% GST)
    this.taxPrice = Math.round(this.itemsPrice * 0.18 * 100) / 100;

    // Shipping (free above ₹500)
    this.shippingPrice = this.itemsPrice > 500 ? 0 : 50;

    // Total
    this.totalPrice = Math.round(
        (this.itemsPrice + this.taxPrice + this.shippingPrice) * 100
    ) / 100;

    return this;
};

// Update order status
OrderSchema.methods.updateStatus = async function (status) {
    this.orderStatus = status;

    if (status === 'delivered') {
        this.deliveredAt = Date.now();
    } else if (status === 'cancelled') {
        this.cancelledAt = Date.now();
    }

    return this.save();
};

module.exports = mongoose.model('Order', OrderSchema);
