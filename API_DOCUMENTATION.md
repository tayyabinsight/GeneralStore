# API Documentation

Base URL: `http://localhost:5000/api` (Development)

All endpoints require authentication except `/auth/login`. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_token>
```

## Table of Contents

1. [Authentication](#authentication)
2. [Products](#products)
3. [Inventory](#inventory)
4. [Orders](#orders)
5. [Employees](#employees)
6. [Reports](#reports)
7. [Barcodes](#barcodes)

---

## Authentication

### Login
**POST** `/auth/login`

Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "John Doe",
      "role": "admin",
      "is_active": true
    },
    "session": {
      "access_token": "jwt_token",
      "refresh_token": "refresh_token"
    }
  }
}
```

### Register Employee
**POST** `/auth/register`

Register a new employee (Admin only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "email": "newemployee@example.com",
  "password": "password123",
  "full_name": "Jane Doe",
  "role": "cashier",
  "phone": "1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "newemployee@example.com",
    "full_name": "Jane Doe",
    "role": "cashier"
  }
}
```

### Get Current User
**GET** `/auth/me`

Get current logged-in user details.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "admin"
  }
}
```

---

## Products

### Get All Products
**GET** `/products`

Get all products with optional filters.

**Headers:** Authorization required

**Query Parameters:**
- `search` (optional): Search by name, SKU, or barcode
- `category` (optional): Filter by category
- `active` (optional): Filter by active status (true/false)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Product Name",
      "sku": "SKU123",
      "barcode": "1234567890",
      "category": "Electronics",
      "unit_price": "99.99",
      "cost_price": "75.00",
      "tax_rate": "5.00",
      "is_active": true,
      "inventory": [
        {
          "quantity": 50,
          "min_stock_level": 10
        }
      ]
    }
  ]
}
```

### Get Product by ID
**GET** `/products/:id`

Get a specific product by ID.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Product Name",
    "sku": "SKU123",
    "description": "Product description",
    "inventory": {
      "quantity": 50,
      "min_stock_level": 10
    }
  }
}
```

### Create Product
**POST** `/products`

Create a new product (Admin/Manager only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "name": "New Product",
  "sku": "SKU456",
  "barcode": "1234567891",
  "description": "Product description",
  "category": "Electronics",
  "unit_price": 99.99,
  "cost_price": 75.00,
  "tax_rate": 5.00,
  "initial_quantity": 100,
  "min_stock_level": 10
}
```

### Update Product
**PUT** `/products/:id`

Update a product (Admin/Manager only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "name": "Updated Product Name",
  "unit_price": 89.99
}
```

### Delete Product
**DELETE** `/products/:id`

Soft delete a product (Admin only).

**Headers:** Authorization required

---

## Inventory

### Get All Inventory
**GET** `/inventory`

Get inventory for all products.

**Headers:** Authorization required

**Query Parameters:**
- `low_stock` (optional): Get only low stock items (true/false)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "product_id": "uuid",
      "quantity": 50,
      "min_stock_level": 10,
      "products": {
        "id": "uuid",
        "name": "Product Name",
        "sku": "SKU123"
      }
    }
  ]
}
```

### Get Low Stock Alerts
**GET** `/inventory/alerts`

Get products with stock below minimum level.

**Headers:** Authorization required

### Stock In
**POST** `/inventory/stock-in`

Add stock to inventory (Admin/Manager only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "product_id": "uuid",
  "quantity": 50,
  "notes": "Received from supplier"
}
```

### Stock Out
**POST** `/inventory/stock-out`

Remove stock from inventory (Admin/Manager only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "product_id": "uuid",
  "quantity": 10,
  "notes": "Damaged items"
}
```

### Get Inventory History
**GET** `/inventory/history/:product_id`

Get inventory movement history for a product.

**Headers:** Authorization required

**Query Parameters:**
- `limit` (optional): Number of records (default: 50)
- `offset` (optional): Pagination offset (default: 0)

---

## Orders

### Get All Orders
**GET** `/orders`

Get all orders with filters.

**Headers:** Authorization required

**Query Parameters:**
- `start_date` (optional): Filter by start date
- `end_date` (optional): Filter by end date
- `payment_status` (optional): Filter by payment status
- `limit` (optional): Number of records (default: 50)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "order_number": "ORD-12345",
      "customer_name": "John Doe",
      "subtotal": "100.00",
      "tax_amount": "5.00",
      "discount_amount": "10.00",
      "total_amount": "95.00",
      "payment_method": "cash",
      "payment_status": "completed",
      "order_items": [
        {
          "product_name": "Product Name",
          "quantity": 2,
          "unit_price": "50.00",
          "total": "100.00"
        }
      ]
    }
  ]
}
```

### Create Order
**POST** `/orders`

Create a new order.

**Headers:** Authorization required

**Request Body:**
```json
{
  "items": [
    {
      "product_id": "uuid",
      "quantity": 2
    }
  ],
  "customer_name": "John Doe",
  "customer_phone": "1234567890",
  "discount_percentage": 10,
  "discount_amount": 0,
  "payment_method": "cash",
  "notes": "Order notes"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "order_number": "ORD-12345",
    "total_amount": "95.00",
    "order_items": []
  }
}
```

### Get Today's Stats
**GET** `/orders/stats/today`

Get today's sales statistics.

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "data": {
    "total_sales": "500.00",
    "order_count": 10,
    "average_order_value": "50.00"
  }
}
```

---

## Reports

### Sales Report
**GET** `/reports/sales`

Get sales report for date range (Admin/Manager only).

**Headers:** Authorization required

**Query Parameters:**
- `start_date` (optional): Start date (YYYY-MM-DD)
- `end_date` (optional): End date (YYYY-MM-DD)

**Response:**
```json
{
  "success": true,
  "data": {
    "total_sales": "5000.00",
    "total_orders": 100,
    "total_discount": "500.00",
    "total_tax": "250.00",
    "average_order_value": "50.00",
    "sales_by_payment_method": {
      "cash": "3000.00",
      "card": "2000.00"
    }
  }
}
```

### Top Products
**GET** `/reports/top-products`

Get top selling products (Admin/Manager only).

**Headers:** Authorization required

**Query Parameters:**
- `start_date` (optional)
- `end_date` (optional)
- `limit` (optional): Number of products (default: 10)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "product_id": "uuid",
      "product_name": "Product Name",
      "total_quantity": 100,
      "total_revenue": "5000.00",
      "order_count": 50
    }
  ]
}
```

### Close Day
**POST** `/reports/daily/close`

Close the day and generate report (Admin/Manager only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "date": "2024-01-15",
  "opening_cash": 1000.00,
  "closing_cash": 1500.00,
  "notes": "Day end notes"
}
```

---

## Barcodes

### Scan Barcode
**POST** `/barcodes/scan`

Scan a barcode to get product information.

**Headers:** Authorization required

**Request Body:**
```json
{
  "barcode": "1234567890",
  "scan_type": "camera"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Product Name",
    "sku": "SKU123",
    "unit_price": "99.99",
    "inventory": [
      {
        "quantity": 50
      }
    ]
  }
}
```

### Add Barcode Mapping
**POST** `/barcodes/add-mapping`

Add additional barcode for a product (Admin/Manager only).

**Headers:** Authorization required

**Request Body:**
```json
{
  "product_id": "uuid",
  "barcode": "9876543210",
  "barcode_type": "EAN-13",
  "is_primary": false
}
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "message": "Error message describing what went wrong"
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting in production using packages like `express-rate-limit`.

## Pagination

List endpoints support pagination using:
- `limit`: Number of items per page
- `offset`: Number of items to skip

Example:
```
GET /orders?limit=20&offset=40
```

This returns items 41-60.

---

For more information or support, please refer to the main README.md file.
