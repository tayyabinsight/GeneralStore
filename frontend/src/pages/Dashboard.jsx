import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FiShoppingCart, FiDollarSign, FiPackage, 
  FiAlertCircle, FiTrendingUp, FiUsers 
} from 'react-icons/fi';
import { ordersAPI, inventoryAPI, productsAPI } from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    todaySales: 0,
    todayOrders: 0,
    lowStockItems: 0,
    totalProducts: 0
  });
  const [loading, setLoading] = useState(true);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [todayStatsRes, lowStockRes, productsRes] = await Promise.all([
        ordersAPI.getTodayStats(),
        inventoryAPI.getAlerts(),
        productsAPI.getAll({ active: true })
      ]);

      setStats({
        todaySales: todayStatsRes.data.data.total_sales || 0,
        todayOrders: todayStatsRes.data.data.order_count || 0,
        lowStockItems: lowStockRes.data.data.length || 0,
        totalProducts: productsRes.data.data.length || 0
      });

      setLowStockProducts(lowStockRes.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Today's Sales",
      value: `$${parseFloat(stats.todaySales).toFixed(2)}`,
      icon: FiDollarSign,
      color: 'bg-green-500',
      link: '/orders'
    },
    {
      title: "Today's Orders",
      value: stats.todayOrders,
      icon: FiShoppingCart,
      color: 'bg-blue-500',
      link: '/orders'
    },
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: FiPackage,
      color: 'bg-purple-500',
      link: '/products'
    },
    {
      title: 'Low Stock Alerts',
      value: stats.lowStockItems,
      icon: FiAlertCircle,
      color: 'bg-red-500',
      link: '/inventory'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <Link to="/billing" className="btn btn-primary">
          <FiShoppingCart className="inline mr-2" />
          New Sale
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className="card hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">{card.title}</p>
                <h3 className="text-3xl font-bold text-gray-800 mt-2">
                  {card.value}
                </h3>
              </div>
              <div className={`${card.color} p-4 rounded-full text-white`}>
                <card.icon size={24} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">Low Stock Items</h2>
            <Link to="/inventory" className="text-primary-600 hover:underline text-sm">
              View All
            </Link>
          </div>
          {lowStockProducts.length > 0 ? (
            <div className="space-y-3">
              {lowStockProducts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-gray-800">
                      {item.products?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      SKU: {item.products?.sku}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-red-600">{item.quantity}</p>
                    <p className="text-xs text-gray-500">
                      Min: {item.min_stock_level}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              All products are well stocked!
            </p>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/billing"
              className="p-6 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors text-center"
            >
              <FiShoppingCart className="mx-auto mb-2 text-primary-600" size={32} />
              <p className="font-semibold text-gray-800">New Sale</p>
            </Link>
            <Link
              to="/products"
              className="p-6 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-center"
            >
              <FiPackage className="mx-auto mb-2 text-green-600" size={32} />
              <p className="font-semibold text-gray-800">Add Product</p>
            </Link>
            <Link
              to="/inventory"
              className="p-6 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors text-center"
            >
              <FiTrendingUp className="mx-auto mb-2 text-yellow-600" size={32} />
              <p className="font-semibold text-gray-800">Stock In</p>
            </Link>
            <Link
              to="/reports"
              className="p-6 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-center"
            >
              <FiUsers className="mx-auto mb-2 text-purple-600" size={32} />
              <p className="font-semibold text-gray-800">Reports</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
