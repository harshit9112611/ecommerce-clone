# ShopEase - E-Commerce Website

A full-stack e-commerce website built with Node.js, Express, MongoDB, and vanilla JavaScript.

## 🚀 Features

### Customer Features
- ✅ User registration & login (JWT authentication)
- ✅ Browse products with search, filter, and sort
- ✅ View product details with reviews
- ✅ Add to cart with quantity management
- ✅ Secure checkout with Stripe or COD
- ✅ Order history and status tracking

### Admin Features
- ✅ Dashboard with stats overview
- ✅ Product management (CRUD)
- ✅ Order management with status updates

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcrypt |
| Payments | Stripe (test mode) |

## 📁 Project Structure

```
ecommerce-clone/
├── backend/
│   ├── config/         # Database connection
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth, error handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── seed.js         # Sample data seeder
│   ├── server.js       # Entry point
│   └── config.env      # Environment variables
├── frontend/
│   ├── css/            # Stylesheets
│   ├── js/             # Client-side scripts
│   ├── pages/          # HTML pages
│   │   ├── admin/      # Admin dashboard
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── products.html
│   │   ├── product-detail.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   └── orders.html
│   └── index.html      # Home page
└── package.json
```

## ⚡ Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- Stripe account (for payments)

### 1. Clone & Install

```bash
cd ecommerce-clone
npm install
```

### 2. Configure Environment

Edit `backend/config.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
NODE_ENV=development
```

### 3. Seed Database (Optional)

```bash
node backend/seed.js
```

This creates:
- Admin: `admin@shopease.com` / `admin123`
- User: `user@shopease.com` / `user123`
- 12 sample products

### 4. Start Server

```bash
npm run dev
```

Open http://localhost:5000

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get single product |
| POST | /api/products | Create product (Admin) |
| PUT | /api/products/:id | Update product (Admin) |
| DELETE | /api/products/:id | Delete product (Admin) |

### Cart
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/cart | Get user cart |
| POST | /api/cart | Add to cart |
| PUT | /api/cart/:itemId | Update quantity |
| DELETE | /api/cart/:itemId | Remove item |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/orders | Get user orders |
| POST | /api/orders | Create order |
| GET | /api/orders/admin/all | Get all orders (Admin) |
| PUT | /api/orders/:id | Update order (Admin) |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/payment/config | Get Stripe key |
| POST | /api/payment/create-intent | Create payment intent |
| POST | /api/payment/confirm | Confirm payment |
| POST | /api/payment/cod | Process COD |

## 💳 Stripe Test Card

```
Card Number: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any 3 digits
```

## 📸 Screenshots

### Home Page
Modern landing page with featured products and categories.

### Products Page
Grid view with filters, search, and sorting options.

### Cart & Checkout
Seamless shopping cart with Stripe payment integration.

### Admin Dashboard
Complete control over products and orders.

## 🔐 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected API routes
- Admin authorization middleware
- Input validation
- Error handling

## 📝 License

MIT License - Feel free to use this project for learning!

---

Built with ❤️ using Node.js and MongoDB
