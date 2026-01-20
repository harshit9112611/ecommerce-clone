/**
 * Seed Script
 * Populates database with sample data
 * Run with: node backend/seed.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/User');
const Product = require('./models/Product');
const Cart = require('./models/Cart');
const Order = require('./models/Order');

// Sample Users
const users = [
    {
        name: 'Admin User',
        email: 'admin@shopease.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        name: 'John Doe',
        email: 'user@shopease.com',
        password: 'user123',
        role: 'user'
    },
    {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'jane123',
        role: 'user'
    }
];

// Sample Products
const products = [
    {
        name: 'iPhone 15 Pro Max',
        description: 'The most powerful iPhone ever with A17 Pro chip, titanium design, and advanced camera system. Features a 6.7-inch Super Retina XDR display with ProMotion technology.',
        price: 134900,
        originalPrice: 159900,
        category: 'Electronics',
        brand: 'Apple',
        stock: 50,
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500'],
        ratings: 4.8,
        numReviews: 245,
        featured: true
    },
    {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'Experience the future with Galaxy AI. Features a 200MP camera, S Pen, and the brightest display ever on a Galaxy phone.',
        price: 129999,
        originalPrice: 144999,
        category: 'Electronics',
        brand: 'Samsung',
        stock: 35,
        images: ['https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500'],
        ratings: 4.7,
        numReviews: 189,
        featured: true
    },
    {
        name: 'Sony WH-1000XM5 Headphones',
        description: 'Industry-leading noise cancellation with exceptional sound quality. 30-hour battery life and ultra-comfortable design.',
        price: 29990,
        originalPrice: 34990,
        category: 'Electronics',
        brand: 'Sony',
        stock: 100,
        images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500'],
        ratings: 4.9,
        numReviews: 567,
        featured: true
    },
    {
        name: 'MacBook Air M3',
        description: '13.6-inch Liquid Retina display, Apple M3 chip, up to 18 hours battery life. Stunningly thin design in midnight color.',
        price: 114900,
        originalPrice: 124900,
        category: 'Electronics',
        brand: 'Apple',
        stock: 25,
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500'],
        ratings: 4.8,
        numReviews: 342
    },
    {
        name: 'Nike Air Max 270',
        description: 'Experience ultimate comfort with the largest Air unit yet. Breathable mesh upper and responsive cushioning for all-day wear.',
        price: 12995,
        originalPrice: 15995,
        category: 'Clothing',
        brand: 'Nike',
        stock: 75,
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'],
        ratings: 4.5,
        numReviews: 423,
        featured: true
    },
    {
        name: 'Levi\'s 501 Original Jeans',
        description: 'The iconic straight leg jean that started it all. Made with quality denim and a classic five-pocket styling.',
        price: 4999,
        originalPrice: 6999,
        category: 'Clothing',
        brand: 'Levi\'s',
        stock: 120,
        images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'],
        ratings: 4.4,
        numReviews: 892
    },
    {
        name: 'Instant Pot Duo 7-in-1',
        description: 'Multi-functional pressure cooker that combines 7 appliances in one. Perfect for quick and easy meals.',
        price: 8999,
        originalPrice: 12999,
        category: 'Home & Kitchen',
        brand: 'Instant Pot',
        stock: 60,
        images: ['https://images.unsplash.com/photo-1585515320310-259814833e62?w=500'],
        ratings: 4.7,
        numReviews: 1245
    },
    {
        name: 'Dyson V15 Detect Vacuum',
        description: 'Laser reveals microscopic dust. Powerful suction with HEPA filtration for a deep clean throughout your home.',
        price: 62900,
        originalPrice: 69900,
        category: 'Home & Kitchen',
        brand: 'Dyson',
        stock: 30,
        images: ['https://images.unsplash.com/photo-1558317374-067fb5f30001?w=500'],
        ratings: 4.6,
        numReviews: 234
    },
    {
        name: 'Atomic Habits by James Clear',
        description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. #1 New York Times bestseller with over 10 million copies sold.',
        price: 499,
        originalPrice: 699,
        category: 'Books',
        brand: 'Penguin',
        stock: 200,
        images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=500'],
        ratings: 4.9,
        numReviews: 5678
    },
    {
        name: 'Yoga Mat Premium',
        description: 'Extra thick 6mm yoga mat with non-slip surface. Perfect for yoga, pilates, and floor exercises.',
        price: 1499,
        originalPrice: 2499,
        category: 'Sports',
        brand: 'YogaPro',
        stock: 150,
        images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500'],
        ratings: 4.3,
        numReviews: 312
    },
    {
        name: 'The Ordinary Niacinamide Serum',
        description: '10% Niacinamide + 1% Zinc - High-strength vitamin and mineral formula to reduce blemishes and congestion.',
        price: 599,
        originalPrice: 899,
        category: 'Beauty',
        brand: 'The Ordinary',
        stock: 300,
        images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500'],
        ratings: 4.6,
        numReviews: 2341
    },
    {
        name: 'LEGO Technic Porsche 911',
        description: 'Build and display the iconic Porsche 911 RSR. 1,580 pieces with authentic details and working features.',
        price: 14999,
        originalPrice: 17999,
        category: 'Toys',
        brand: 'LEGO',
        stock: 40,
        images: ['https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500'],
        ratings: 4.8,
        numReviews: 456
    }
];

// Connect to MongoDB and seed
async function seedDatabase() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Product.deleteMany({});
        await Cart.deleteMany({});
        await Order.deleteMany({});

        // Create users
        console.log('👥 Creating users...');
        const createdUsers = [];
        for (const userData of users) {
            const user = await User.create(userData);
            createdUsers.push(user);
            console.log(`   Created: ${user.email} (${user.role})`);
        }

        // Create products
        console.log('📦 Creating products...');
        const adminUser = createdUsers.find(u => u.role === 'admin');
        for (const productData of products) {
            productData.createdBy = adminUser._id;
            const product = await Product.create(productData);
            console.log(`   Created: ${product.name}`);
        }

        console.log('\n' + '='.repeat(50));
        console.log('✅ DATABASE SEEDED SUCCESSFULLY!');
        console.log('='.repeat(50));
        console.log('\n📋 Login Credentials:');
        console.log('   Admin: admin@shopease.com / admin123');
        console.log('   User:  user@shopease.com / user123');
        console.log('\n🚀 Start the server with: npm run dev');
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

// Run seeder
seedDatabase();
