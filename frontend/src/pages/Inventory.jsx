import { useState, useEffect } from 'react';
import { FiPlus, FiMinus, FiAlertCircle } from 'react-icons/fi';
import { inventoryAPI } from '../services/api';
import toast from 'react-hot-toast';
import StockModal from '../components/StockModal';

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('in');
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await inventoryAPI.getAll();
      setInventory(response.data.data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleStockIn = (product) => {
    setSelectedProduct(product);
    setModalType('in');
    setShowModal(true);
  };

  const handleStockOut = (product) => {
    setSelectedProduct(product);
    setModalType('out');
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedProduct(null);
    fetchInventory();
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
      <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Min Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const isLowStock = item.quantity < item.min_stock_level;
                return (
                  <tr key={item.id}>
                    <td className="font-semibold">{item.products?.name}</td>
                    <td>{item.products?.sku}</td>
                    <td>{item.products?.category || '-'}</td>
                    <td>
                      <span className={isLowStock ? 'text-red-600 font-bold' : ''}>
                        {item.quantity}
                      </span>
                    </td>
                    <td>{item.min_stock_level}</td>
                    <td>
                      {isLowStock ? (
                        <span className="badge badge-danger">
                          <FiAlertCircle className="inline mr-1" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="badge badge-success">In Stock</span>
                      )}
                    </td>
                    <td>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleStockIn(item)}
                          className="btn btn-primary btn-sm"
                        >
                          <FiPlus className="mr-1" />
                          Stock In
                        </button>
                        <button
                          onClick={() => handleStockOut(item)}
                          className="btn btn-secondary btn-sm"
                        >
                          <FiMinus className="mr-1" />
                          Stock Out
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <StockModal
          product={selectedProduct}
          type={modalType}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
};

export default Inventory;
