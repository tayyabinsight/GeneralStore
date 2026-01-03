import { useState, useEffect } from 'react';
import { FiDollarSign, FiShoppingCart, FiPackage, FiTrendingUp } from 'react-icons/fi';
import { reportsAPI } from '../services/api';
import { format, subDays } from 'date-fns';
import toast from 'react-hot-toast';

const Reports = () => {
  const [salesReport, setSalesReport] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start_date: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    end_date: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    fetchReports();
  }, [dateRange]);

  const fetchReports = async () => {
    try {
      const [salesRes, topProductsRes, lowStockRes] = await Promise.all([
        reportsAPI.getSales(dateRange),
        reportsAPI.getTopProducts({ ...dateRange, limit: 10 }),
        reportsAPI.getLowStock()
      ]);

      setSalesReport(salesRes.data.data);
      setTopProducts(topProductsRes.data.data);
      setLowStock(lowStockRes.data.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Reports & Analytics</h1>
      </div>

      <div className="card">
        <h3 className="font-bold text-gray-800 mb-4">Date Range</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start_date}
              onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end_date}
              onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
              className="input"
            />
          </div>
        </div>
      </div>

      {salesReport && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Sales</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">
                    ${salesReport.total_sales}
                  </h3>
                </div>
                <div className="bg-green-500 p-3 rounded-full text-white">
                  <FiDollarSign size={20} />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Orders</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">
                    {salesReport.total_orders}
                  </h3>
                </div>
                <div className="bg-blue-500 p-3 rounded-full text-white">
                  <FiShoppingCart size={20} />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Avg Order Value</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">
                    ${salesReport.average_order_value}
                  </h3>
                </div>
                <div className="bg-purple-500 p-3 rounded-full text-white">
                  <FiTrendingUp size={20} />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Discounts</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">
                    ${salesReport.total_discount}
                  </h3>
                </div>
                <div className="bg-orange-500 p-3 rounded-full text-white">
                  <FiPackage size={20} />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Top Selling Products</h2>
              <div className="space-y-3">
                {topProducts.map((product, index) => (
                  <div key={product.product_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-primary-600">#{index + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-800">{product.product_name}</p>
                        <p className="text-sm text-gray-600">Qty: {product.total_quantity}</p>
                      </div>
                    </div>
                    <p className="font-bold text-green-600">
                      ${parseFloat(product.total_revenue).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Low Stock Alerts</h2>
              <div className="space-y-3">
                {lowStock.slice(0, 10).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-800">{item.products?.name}</p>
                      <p className="text-sm text-gray-600">SKU: {item.products?.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-red-600">{item.quantity}</p>
                      <p className="text-xs text-gray-500">Min: {item.min_stock_level}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
