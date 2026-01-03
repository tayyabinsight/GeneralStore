import { useState, useEffect } from 'react';
import { FiTrash2, FiCamera, FiSearch, FiShoppingCart } from 'react-icons/fi';
import { useCartStore } from '../store/useStore';
import { productsAPI, ordersAPI, barcodesAPI } from '../services/api';
import toast from 'react-hot-toast';
import BarcodeScanner from '../components/BarcodeScanner';

const Billing = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    discount,
    setDiscount,
    clearCart,
    getSubtotal,
    getTax,
    getDiscount,
    getTotal
  } = useCartStore();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll({ active: true });
      setProducts(response.data.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    }
  };

  const handleSearch = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (term.length > 2) {
      try {
        const response = await productsAPI.getAll({ search: term, active: true });
        setProducts(response.data.data);
      } catch (error) {
        console.error('Error searching products:', error);
      }
    } else if (term.length === 0) {
      fetchProducts();
    }
  };

  const handleBarcodeScan = async (barcode) => {
    try {
      const response = await barcodesAPI.scan({ 
        barcode, 
        scan_type: 'camera' 
      });
      
      const product = response.data.data;
      
      if (product.inventory && product.inventory[0]?.quantity > 0) {
        addItem(product);
        toast.success(`Added ${product.name} to cart`);
      } else {
        toast.error('Product out of stock');
      }
    } catch (error) {
      console.error('Barcode scan error:', error);
      toast.error('Product not found');
    } finally {
      setShowScanner(false);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        items: items.map(item => ({
          product_id: item.id,
          quantity: item.quantity
        })),
        customer_name: customerName || undefined,
        customer_phone: customerPhone || undefined,
        discount_percentage: discount.type === 'percentage' ? discount.value : 0,
        discount_amount: discount.type === 'fixed' ? discount.value : 0,
        payment_method: paymentMethod
      };

      const response = await ordersAPI.create(orderData);
      
      toast.success('Order created successfully!');
      clearCart();
      setCustomerName('');
      setCustomerPhone('');
      setDiscount({ type: 'percentage', value: 0 });
      
      console.log('Order created:', response.data.data);
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.response?.data?.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = getSubtotal();
  const tax = getTax();
  const discountAmount = getDiscount();
  const total = getTotal();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Billing</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex space-x-4 mb-4">
              <div className="flex-1 relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products by name, SKU, or barcode..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="input pl-10"
                />
              </div>
              <button
                onClick={() => setShowScanner(true)}
                className="btn btn-primary"
              >
                <FiCamera className="mr-2" />
                Scan
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
              {products.map((product) => {
                const stock = product.inventory?.[0]?.quantity || 0;
                return (
                  <button
                    key={product.id}
                    onClick={() => {
                      if (stock > 0) {
                        addItem(product);
                        toast.success(`Added ${product.name}`);
                      } else {
                        toast.error('Out of stock');
                      }
                    }}
                    disabled={stock === 0}
                    className={`p-4 border rounded-lg text-left hover:shadow-md transition-shadow ${
                      stock === 0 ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <h3 className="font-semibold text-gray-800 truncate">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-600">{product.sku}</p>
                    <p className="text-lg font-bold text-primary-600 mt-2">
                      ${parseFloat(product.unit_price).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">Stock: {stock}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              <FiShoppingCart className="inline mr-2" />
              Cart ({items.length})
            </h2>

            {items.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Cart is empty</p>
            ) : (
              <>
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between border-b pb-2">
                      <div className="flex-1">
                        <p className="font-semibold text-sm">{item.name}</p>
                        <p className="text-xs text-gray-600">
                          ${parseFloat(item.unit_price).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                          className="w-16 px-2 py-1 border rounded text-center"
                        />
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax:</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Discount:</span>
                    <span className="text-red-600">-${discountAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-800 mb-3">Customer Details</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Customer Name (Optional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="input"
              />
              <input
                type="tel"
                placeholder="Phone Number (Optional)"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="input"
              />
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-800 mb-3">Discount</h3>
            <div className="space-y-3">
              <select
                value={discount.type}
                onChange={(e) => setDiscount({ ...discount, type: e.target.value })}
                className="input"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Discount value"
                value={discount.value}
                onChange={(e) => setDiscount({ ...discount, value: parseFloat(e.target.value) || 0 })}
                className="input"
              />
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold text-gray-800 mb-3">Payment Method</h3>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="input"
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="other">Other</option>
            </select>
          </div>

          <button
            onClick={handleCheckout}
            disabled={loading || items.length === 0}
            className="btn btn-success w-full py-3 text-lg"
          >
            {loading ? 'Processing...' : 'Complete Sale'}
          </button>
        </div>
      </div>

      {showScanner && (
        <BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
};

export default Billing;
