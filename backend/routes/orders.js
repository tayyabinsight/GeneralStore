import express from 'express';
import { supabase } from '../config/supabase.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { start_date, end_date, payment_status, limit = 50, offset = 0 } = req.query;

    let query = supabase
      .from('orders')
      .select(`
        *,
        users!orders_created_by_fkey (
          full_name,
          email
        ),
        order_items (
          *,
          products (
            name,
            sku
          )
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (start_date) {
      query = query.gte('created_at', start_date);
    }

    if (end_date) {
      query = query.lte('created_at', end_date);
    }

    if (payment_status) {
      query = query.eq('payment_status', payment_status);
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch orders', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        users!orders_created_by_fkey (
          full_name,
          email,
          role
        ),
        order_items (
          *,
          products (
            name,
            sku,
            barcode
          )
        )
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new AppError('Order not found', 404);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req, res, next) => {
  try {
    const {
      items,
      customer_name,
      customer_phone,
      discount_percentage = 0,
      discount_amount = 0,
      payment_method,
      notes
    } = req.body;

    if (!items || items.length === 0) {
      throw new AppError('Order must contain at least one item', 400);
    }

    let subtotal = 0;
    let totalTax = 0;
    const orderItems = [];

    for (const item of items) {
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('*, inventory(*)')
        .eq('id', item.product_id)
        .single();

      if (productError || !product) {
        throw new AppError(`Product ${item.product_id} not found`, 404);
      }

      const inventory = product.inventory?.[0];
      if (!inventory || inventory.quantity < item.quantity) {
        throw new AppError(`Insufficient stock for ${product.name}`, 400);
      }

      const itemSubtotal = product.unit_price * item.quantity;
      const itemTax = (itemSubtotal * (product.tax_rate || 0)) / 100;
      const itemTotal = itemSubtotal + itemTax;

      subtotal += itemSubtotal;
      totalTax += itemTax;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        quantity: item.quantity,
        unit_price: product.unit_price,
        tax_rate: product.tax_rate || 0,
        tax_amount: itemTax,
        subtotal: itemSubtotal,
        total: itemTotal
      });
    }

    const actualDiscountAmount = discount_amount || (subtotal * discount_percentage) / 100;
    const totalAmount = subtotal + totalTax - actualDiscountAmount;

    const orderNumber = generateOrderNumber();

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_name,
        customer_phone,
        subtotal,
        discount_amount: actualDiscountAmount,
        discount_percentage,
        tax_amount: totalTax,
        total_amount: totalAmount,
        payment_method,
        payment_status: 'completed',
        notes,
        created_by: req.user.id
      })
      .select()
      .single();

    if (orderError) {
      throw new AppError('Failed to create order', 400);
    }

    const orderItemsWithOrderId = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsWithOrderId);

    if (itemsError) {
      throw new AppError('Failed to add order items', 400);
    }

    for (const item of items) {
      const { data: currentInventory } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('product_id', item.product_id)
        .single();

      const newQuantity = currentInventory.quantity - item.quantity;

      await supabase
        .from('inventory')
        .update({ quantity: newQuantity })
        .eq('product_id', item.product_id);

      await supabase
        .from('inventory_history')
        .insert({
          product_id: item.product_id,
          quantity_change: -item.quantity,
          quantity_after: newQuantity,
          transaction_type: 'sale',
          reference_id: order.id,
          created_by: req.user.id
        });
    }

    const { data: fullOrder } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*)
      `)
      .eq('id', order.id)
      .single();

    res.status(201).json({
      success: true,
      data: fullOrder
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id/status', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    if (!payment_status) {
      throw new AppError('Payment status is required', 400);
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new AppError('Failed to update order status', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', id)
      .single();

    if (orderError || !order) {
      throw new AppError('Order not found', 404);
    }

    for (const item of order.order_items) {
      const { data: currentInventory } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('product_id', item.product_id)
        .single();

      const newQuantity = currentInventory.quantity + item.quantity;

      await supabase
        .from('inventory')
        .update({ quantity: newQuantity })
        .eq('product_id', item.product_id);

      await supabase
        .from('inventory_history')
        .insert({
          product_id: item.product_id,
          quantity_change: item.quantity,
          quantity_after: newQuantity,
          transaction_type: 'return',
          reference_id: order.id,
          notes: 'Order cancelled/returned',
          created_by: req.user.id
        });
    }

    const { error: deleteError } = await supabase
      .from('orders')
      .update({ payment_status: 'cancelled' })
      .eq('id', id);

    if (deleteError) {
      throw new AppError('Failed to cancel order', 400);
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/stats/today', authenticate, async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('orders')
      .select('total_amount, payment_method')
      .gte('created_at', today.toISOString())
      .eq('payment_status', 'completed');

    if (error) {
      throw new AppError('Failed to fetch today\'s stats', 400);
    }

    const totalSales = data.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    const orderCount = data.length;

    res.json({
      success: true,
      data: {
        total_sales: totalSales.toFixed(2),
        order_count: orderCount,
        average_order_value: orderCount > 0 ? (totalSales / orderCount).toFixed(2) : '0.00'
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
