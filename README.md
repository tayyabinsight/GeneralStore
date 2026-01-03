# POS and Inventory Management System

A comprehensive Point-of-Sale (POS) and Inventory Management System built with React.js, Node.js, Express, and Supabase (PostgreSQL).

## 🚀 Features

### Core Functionality
- ✅ **Authentication & Employee Management** - Role-based access control (Admin, Manager, Cashier)
- ✅ **Inventory Management** - Complete product catalog with real-time stock tracking
- ✅ **Billing System** - Multi-item invoicing with discounts, taxes, and multiple payment methods
- ✅ **Multi-Device Support** - Real-time synchronization using Supabase Realtime
- ✅ **Barcode Scanning** - HTML5 camera integration for quick product lookup
- ✅ **Day-End Operations** - Daily reports and cash reconciliation
- ✅ **Analytics & Reporting** - Sales analytics, top products, employee performance

### Key Features
- Real-time inventory updates across all devices
- Low stock alerts and notifications
- Barcode scanning via camera or manual input
- Comprehensive sales reporting
- Multi-user concurrent operations
- Responsive design (desktop, tablet, mobile)
- Audit logs and transaction history

## 🛠 Tech Stack

### Frontend
- **React.js** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **html5-qrcode** - Barcode scanning
- **Recharts** - Data visualization
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **Supabase** - Database and authentication
- **PostgreSQL** - Database
- **JWT** - Token-based authentication

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Supabase account

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pos-inventory-system
```

### 2. Setup Supabase

1. Create a new project on [Supabase](https://supabase.com)
2. Go to SQL Editor and execute the schema from `backend/database/schema.sql`
3. Copy your project URL and anon key from Settings > API
4. Enable Email authentication in Authentication > Providers

### 3. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file in the backend directory:
```env
PORT=5000
NODE_ENV=development

SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_role_key

JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=24h

CORS_ORIGIN=http://localhost:3000
```

Start the backend server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Start the frontend development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 👥 Default Users

After running the database schema, you'll have these users in the database. You need to create corresponding auth users in Supabase:

1. Go to Supabase Dashboard > Authentication > Users
2. Click "Add user" for each:
   - **Admin**: admin@store.com
   - **Manager**: manager@store.com
   - **Cashier**: cashier@store.com
3. Set passwords for each user
4. Make sure the email matches the ones in the `users` table

## 📱 Usage

### Login
1. Navigate to `http://localhost:3000`
2. Use one of the default user credentials
3. You'll be redirected to the dashboard

### Dashboard
- View today's sales statistics
- Check low stock alerts
- Quick access to main features

### Billing (POS)
1. Click "Billing" or "New Sale" button
2. Search for products or use barcode scanner
3. Add items to cart
4. Apply discounts if needed
5. Select payment method
6. Complete sale

### Product Management
1. Navigate to "Products"
2. Add new products with SKU, barcode, price
3. Edit or deactivate existing products
4. View current stock levels

### Inventory Management
1. Navigate to "Inventory"
2. Stock In: Add inventory for products
3. Stock Out: Remove inventory
4. View low stock alerts
5. Track inventory history

### Reports
1. Navigate to "Reports"
2. Select date range
3. View sales analytics
4. Check top-selling products
5. Monitor low stock items
6. Review employee performance (Admin/Manager only)

### Employee Management (Admin only)
1. Navigate to "Employees"
2. View all employees
3. Manage roles and permissions
4. Track employee activity

## 🔐 Security

- JWT-based authentication
- Row Level Security (RLS) in Supabase
- Role-based access control
- Secure password hashing
- HTTPS recommended for production

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register new employee (Admin only)
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/barcode/:barcode` - Get product by barcode

### Inventory
- `GET /api/inventory` - Get all inventory
- `GET /api/inventory/alerts` - Get low stock alerts
- `POST /api/inventory/stock-in` - Add stock
- `POST /api/inventory/stock-out` - Remove stock
- `POST /api/inventory/adjust` - Adjust stock
- `GET /api/inventory/history/:product_id` - Get inventory history

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status
- `DELETE /api/orders/:id` - Cancel order

### Reports
- `GET /api/reports/sales` - Get sales report
- `GET /api/reports/top-products` - Get top selling products
- `GET /api/reports/daily/:date` - Get daily report
- `POST /api/reports/daily/close` - Close day and generate report

### Barcodes
- `POST /api/barcodes/scan` - Scan barcode
- `POST /api/barcodes/add-mapping` - Add barcode mapping
- `GET /api/barcodes/mappings/:product_id` - Get barcode mappings

## 🗄 Database Schema

The system uses the following main tables:
- `users` - Employee accounts and roles
- `products` - Product catalog
- `inventory` - Stock levels
- `inventory_history` - Stock movements
- `orders` - Sales transactions
- `order_items` - Order line items
- `barcode_mappings` - Product barcode associations
- `daily_reports` - End-of-day reports
- `audit_logs` - System audit trail
- `scan_history` - Barcode scan tracking

## 🚀 Production Deployment

### Backend Deployment
1. Set `NODE_ENV=production` in environment variables
2. Use a process manager like PM2
3. Set up SSL/TLS certificates
4. Configure proper CORS origins
5. Use environment-specific secrets

### Frontend Deployment
1. Build the production bundle: `npm run build`
2. Deploy to static hosting (Vercel, Netlify, etc.)
3. Update API URL in environment variables
4. Enable HTTPS

### Supabase Configuration
1. Set up Row Level Security policies
2. Configure email templates
3. Enable database backups
4. Monitor usage and performance

## 📊 Performance Optimization

- Database indexing on frequently queried columns
- API response caching where appropriate
- Lazy loading of components
- Image optimization
- Code splitting

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📝 License

MIT License - feel free to use this project for commercial or personal purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on the repository.

## 🎉 Acknowledgments

- Built with modern web technologies
- Powered by Supabase
- UI components inspired by modern design principles

---

**Note**: This is a production-ready system suitable for small to medium-sized retail operations. For large-scale deployments, additional optimization and infrastructure may be required.
