# ToyStore - E-commerce Platform

A full-stack e-commerce platform for an online toy store built with React (frontend) and Flask (backend). Features include product management, shopping cart, orders, payments via Stripe, admin dashboard, analytics, and more.

## 🚀 Features

### Customer Features
- **Product Browsing**: Browse products by collections/categories
- **Product Details**: View detailed product information with reviews
- **Shopping Cart**: Add/remove items, update quantities
- **Wishlist**: Save favorite products for later
- **User Authentication**: Register, login, and profile management
- **Checkout**: Secure checkout with multiple payment options
- **Stripe Integration**: Credit/debit card payments via Stripe
- **Cash on Delivery**: Alternative payment method
- **Order Tracking**: View order history and status
- **Product Reviews**: Rate and review purchased products
- **Coupons**: Apply discount coupons at checkout

### Admin Features
- **Dashboard**: Analytics and overview statistics
- **Product Management**: Add, edit, delete products with images
- **Collection Management**: Organize products into collections
- **Order Management**: View, update status, delete orders, print invoices
- **User Management**: View and manage user accounts
- **Sales Management**: Create and manage sales/discounts
- **Coupon Management**: Create and manage discount coupons
- **Analytics**: Revenue trends, top products, sales reports
- **Notifications**: Real-time notifications for new orders
- **CSV Export**: Export analytics data to CSV

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI library
- **React Router** - Routing
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Stripe.js** - Payment processing
- **Lucide React** - Icons
- **Recharts** - Analytics charts
- **Framer Motion** - Animations
- **Three.js** - 3D graphics

### Backend
- **Flask** - Web framework
- **SQLAlchemy** - ORM
- **SQLite** - Database
- **Flask-JWT-Extended** - Authentication
- **Stripe API** - Payment processing
- **Python-dotenv** - Environment variables
- **Pytz** - Timezone handling

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.8 or higher) - [Download](https://www.python.org/)
- **pip** - Python package manager
- **Git** - Version control

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd WonderlandToyStore
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# Create virtual environment (Mac/Linux)
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Variables

Create a `.env` file in the `backend` directory:

```env
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

**Note**: For Stripe keys, sign up at [stripe.com](https://stripe.com) and get your test API keys from the dashboard.

### 4. Initialize Database

The database will be automatically created when you run the Flask app. Alternatively, you can use the provided SQL file:

```bash
# Using Python (recommended - creates all tables)
python app.py

# Or using SQL file (see database.sql)
sqlite3 toystore.db < database.sql
```

### 5. Create Admin User

```bash
python create_admin.py
```

Follow the prompts to create an admin account.

### 6. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install
```

## 🚀 Running the Application

### Start Backend Server

```bash
cd backend
# Activate virtual environment if not already activated
venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # Mac/Linux

# Run Flask app
python app.py
```

The backend server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd frontend

# Run development server
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is busy)

## 📁 Project Structure

```
WonderlandToyStore/
├── backend/
│   ├── app.py                 # Flask application entry point
│   ├── database.py            # Database initialization
│   ├── models.py              # SQLAlchemy models
│   ├── requirements.txt       # Python dependencies
│   ├── database.sql           # SQL schema file
│   ├── .env                   # Environment variables (create this)
│   ├── routes/
│   │   ├── public/            # Public API routes
│   │   │   ├── products.py
│   │   │   ├── users.py
│   │   │   ├── cart.py
│   │   │   ├── orders.py
│   │   │   ├── payments.py
│   │   │   └── ...
│   │   └── admin/             # Admin API routes
│   │       ├── products.py
│   │       ├── orders.py
│   │       ├── analytics.py
│   │       └── ...
│   └── middleware/
│       └── admin_auth.py      # Admin authentication middleware
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   ├── main.jsx           # Entry point
│   │   ├── pages/             # Page components
│   │   │   ├── customer/      # Customer pages
│   │   │   └── admin/         # Admin pages
│   │   ├── components/        # Reusable components
│   │   ├── context/           # React contexts
│   │   └── services/          # API services
│   ├── package.json           # Node dependencies
│   └── vite.config.js         # Vite configuration
│
└── README.md                  # This file
```

## 🔐 Default Credentials

After creating an admin user, you can log in with:
- **Admin Panel**: `http://localhost:5173/admin/login`
- Use the credentials you created with `create_admin.py`

## 🌐 API Endpoints

### Public Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product details
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `POST /api/cart` - Add to cart
- `GET /api/cart` - Get user cart
- `POST /api/orders` - Create order
- `POST /api/payments/create-intent` - Create Stripe payment intent

### Admin Endpoints
- `GET /api/admin/products` - Get all products (admin)
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/analytics/overview` - Get analytics overview
- `POST /api/admin/coupons` - Create coupon
- `POST /api/admin/sales` - Create sale

## 🗄️ Database Schema

The application uses SQLite database with the following main tables:
- `users` - User accounts
- `collections` - Product collections/categories
- `products` - Product information
- `cart_items` - Shopping cart items
- `orders` - Customer orders
- `order_items` - Order line items
- `wishlist_items` - User wishlists
- `reviews` - Product reviews
- `coupons` - Discount coupons
- `sales` - Sales/discounts
- `notifications` - Admin notifications

See `backend/database.sql` for complete schema.

## 🔒 Security

- Passwords are hashed using Werkzeug's password hashing
- JWT tokens for authentication
- Admin routes protected with `@admin_required` decorator
- CORS enabled for frontend-backend communication
- Environment variables for sensitive keys

## 📝 Environment Variables

Create a `.env` file in the `backend` directory with:

```env
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
PORT=5000
HOST=0.0.0.0
```

## 🧪 Testing Stripe

For testing Stripe payments, use Stripe's test card numbers:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- Use any future expiry date, any 3-digit CVC, and any ZIP code

## 🐛 Troubleshooting

### Backend Issues
- **Module not found**: Make sure virtual environment is activated and dependencies are installed
- **Database errors**: Delete `toystore.db` and let the app recreate it
- **Port already in use**: Change `PORT` in `.env` or kill the process using port 5000

### Frontend Issues
- **Module not found**: Run `npm install` again
- **Build errors**: Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- **CORS errors**: Ensure backend is running and CORS is enabled

### Stripe Issues
- **Payment fails**: Check that Stripe keys are set correctly in `.env`
- **Test mode**: Ensure you're using test API keys (start with `sk_test_` and `pk_test_`)

## 📦 Building for Production

### Frontend
```bash
cd frontend
npm run build
```
The production build will be in the `frontend/dist` directory.

### Backend
For production, consider:
- Using a production WSGI server (Gunicorn, uWSGI)
- Setting up a proper database (PostgreSQL, MySQL)
- Using environment variables for all secrets
- Enabling HTTPS
- Setting up proper logging

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name
- GitHub: [@yourusername](https://github.com/yourusername)

## 🙏 Acknowledgments

- Stripe for payment processing
- React team for the amazing framework
- Flask team for the lightweight backend framework
- All open-source contributors

## 📞 Support

For support, email your-email@example.com or create an issue in the repository.

---

**Note**: This is a development project. For production use, ensure proper security measures, database backups, and deployment configurations are in place.

