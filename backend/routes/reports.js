import express from 'express';
import { supabase } from '../config/supabase.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/sales', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { start_date, end_date, group_by = 'day' } = req.query;

    let query = supabase
      .from('orders')
      .select('*')
      .eq('payment_status', 'completed');

    if (start_date) {
      query = query.gte('created_at', start_date);
    }

    if (end_date) {
      query = query.lte('created_at', end_date);
    }

    const { data: orders, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch sales data', 400);
    }

    const totalSales = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    const totalDiscount = orders.reduce((sum, order) => sum + parseFloat(order.discount_amount), 0);
    const totalTax = orders.reduce((sum, order) => sum + parseFloat(order.tax_amount), 0);

    const salesByPaymentMethod = orders.reduce((acc, order) => {
      const method = order.payment_method || 'other';
      acc[method] = (acc[method] || 0) + parseFloat(order.total_amount);
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        total_sales: totalSales.toFixed(2),
        total_orders: orders.length,
        total_discount: totalDiscount.toFixed(2),
        total_tax: totalTax.toFixed(2),
        average_order_value: orders.length > 0 ? (totalSales / orders.length).toFixed(2) : '0.00',
        sales_by_payment_method: salesByPaymentMethod,
        orders
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/top-products', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { start_date, end_date, limit = 10 } = req.query;

    let query = supabase
      .from('order_items')
      .select(`
        product_id,
        product_name,
        product_sku,
        quantity,
        total,
        orders!inner(created_at, payment_status)
      `)
      .eq('orders.payment_status', 'completed');

    if (start_date) {
      query = query.gte('orders.created_at', start_date);
    }

    if (end_date) {
      query = query.lte('orders.created_at', end_date);
    }

    const { data: items, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch top products', 400);
    }

    const productStats = items.reduce((acc, item) => {
      const key = item.product_id;
      if (!acc[key]) {
        acc[key] = {
          product_id: item.product_id,
          product_name: item.product_name,
          product_sku: item.product_sku,
          total_quantity: 0,
          total_revenue: 0,
          order_count: 0
        };
      }
      acc[key].total_quantity += item.quantity;
      acc[key].total_revenue += parseFloat(item.total);
      acc[key].order_count += 1;
      return acc;
    }, {});

    const topProducts = Object.values(productStats)
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, parseInt(limit));

    res.json({
      success: true,
      data: topProducts
    });
  } catch (error) {
    next(error);
  }
});

router.get('/daily/:date', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { date } = req.params;

    const { data: report, error } = await supabase
      .from('daily_reports')
      .select('*')
      .eq('report_date', date)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new AppError('Failed to fetch daily report', 400);
    }

    res.json({
      success: true,
      data: report || null
    });
  } catch (error) {
    next(error);
  }
});

router.post('/daily/close', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { date, opening_cash, closing_cash, notes } = req.body;

    if (!date) {
      throw new AppError('Date is required', 400);
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .gte('created_at', startOfDay.toISOString())
      .lte('created_at', endOfDay.toISOString())
      .eq('payment_status', 'completed');

    if (ordersError) {
      throw new AppError('Failed to fetch orders for the day', 400);
    }

    const totalSales = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    const totalOrders = orders.length;
    const totalDiscounts = orders.reduce((sum, order) => sum + parseFloat(order.discount_amount), 0);
    const totalTax = orders.reduce((sum, order) => sum + parseFloat(order.tax_amount), 0);

    const { data: orderItems } = await supabase
      .from('order_items')
      .select('quantity, order_id')
      .in('order_id', orders.map(o => o.id));

    const totalItemsSold = orderItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

    const paymentMethodTotals = orders.reduce((acc, order) => {
      const method = order.payment_method || 'other';
      acc[method] = (acc[method] || 0) + parseFloat(order.total_amount);
      return acc;
    }, {});

    const cashDifference = closing_cash && opening_cash 
      ? closing_cash - opening_cash - (paymentMethodTotals.cash || 0)
      : null;

    const { data: report, error: reportError } = await supabase
      .from('daily_reports')
      .upsert({
        report_date: date,
        total_sales: totalSales,
        total_orders: totalOrders,
        total_items_sold: totalItemsSold,
        total_discounts: totalDiscounts,
        total_tax: totalTax,
        cash_sales: paymentMethodTotals.cash || 0,
        card_sales: paymentMethodTotals.card || 0,
        upi_sales: paymentMethodTotals.upi || 0,
        other_sales: paymentMethodTotals.other || 0,
        opening_cash,
        closing_cash,
        cash_difference: cashDifference,
        notes,
        created_by: req.user.id,
        closed_at: new Date().toISOString()
      }, {
        onConflict: 'report_date'
      })
      .select()
      .single();

    if (reportError) {
      throw new AppError('Failed to create daily report', 400);
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
});

router.get('/inventory/low-stock', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('inventory')
      .select(`
        *,
        products (
          id,
          name,
          sku,
          category,
          unit_price,
          cost_price
        )
      `)
      .filter('quantity', 'lt', supabase.raw('min_stock_level'))
      .eq('products.is_active', true);

    if (error) {
      throw new AppError('Failed to fetch low stock items', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.get('/employee-performance', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;

    let query = supabase
      .from('orders')
      .select(`
        created_by,
        total_amount,
        users!orders_created_by_fkey (
          full_name,
          email,
          role
        )
      `)
      .eq('payment_status', 'completed');

    if (start_date) {
      query = query.gte('created_at', start_date);
    }

    if (end_date) {
      query = query.lte('created_at', end_date);
    }

    const { data: orders, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch employee performance', 400);
    }

    const performance = orders.reduce((acc, order) => {
      const employeeId = order.created_by;
      if (!acc[employeeId]) {
        acc[employeeId] = {
          employee: order.users,
          total_sales: 0,
          order_count: 0
        };
      }
      acc[employeeId].total_sales += parseFloat(order.total_amount);
      acc[employeeId].order_count += 1;
      return acc;
    }, {});

    const performanceData = Object.values(performance)
      .map(p => ({
        ...p,
        total_sales: p.total_sales.toFixed(2),
        average_order_value: (p.total_sales / p.order_count).toFixed(2)
      }))
      .sort((a, b) => parseFloat(b.total_sales) - parseFloat(a.total_sales));

    res.json({
      success: true,
      data: performanceData
    });
  } catch (error) {
    next(error);
  }
});

export default router;
