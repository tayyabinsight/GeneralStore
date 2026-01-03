import { useState, useEffect } from 'react';
import { FiEye } from 'react-icons/fi';
import { ordersAPI } from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await ordersAPI.getAll({ limit: 100 });
      setOrders(response.data.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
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
      <h1 className="text-3xl font-bold text-gray-800">Orders</h1>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="font-semibold">{order.order_number}</td>
                  <td>{format(new Date(order.created_at), 'MMM dd, yyyy HH:mm')}</td>
                  <td>{order.customer_name || 'Walk-in'}</td>
                  <td>{order.order_items?.length || 0}</td>
                  <td className="font-bold">${parseFloat(order.total_amount).toFixed(2)}</td>
                  <td>
                    <span className="badge badge-info uppercase">
                      {order.payment_method}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${
                      order.payment_status === 'completed' ? 'badge-success' :
                      order.payment_status === 'pending' ? 'badge-warning' :
                      'badge-danger'
                    }`}>
                      {order.payment_status}
                    </span>
                  </td>
                  <td>
                    <button className="text-blue-600 hover:text-blue-800">
                      <FiEye />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Orders;
