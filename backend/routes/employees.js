import express from 'express';
import { supabase, supabaseAdmin } from '../config/supabase.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { role, is_active } = req.query;

    let query = supabase
      .from('users')
      .select('*')
      .order('full_name', { ascending: true });

    if (role) {
      query = query.eq('role', role);
    }

    if (is_active !== undefined) {
      query = query.eq('is_active', is_active === 'true');
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch employees', 400);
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

    if (req.user.role !== 'admin' && req.user.role !== 'manager' && req.user.id !== id) {
      throw new AppError('Insufficient permissions', 403);
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new AppError('Employee not found', 404);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { full_name, role, phone, is_active } = req.body;

    const updateData = {};
    if (full_name) updateData.full_name = full_name;
    if (role) updateData.role = role;
    if (phone !== undefined) updateData.phone = phone;
    if (is_active !== undefined) updateData.is_active = is_active;

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new AppError('Failed to update employee', 400);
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

    if (id === req.user.id) {
      throw new AppError('Cannot delete your own account', 400);
    }

    const { error } = await supabase
      .from('users')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      throw new AppError('Failed to deactivate employee', 400);
    }

    res.json({
      success: true,
      message: 'Employee deactivated successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/performance', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { start_date, end_date } = req.query;

    let query = supabase
      .from('orders')
      .select('total_amount, created_at')
      .eq('created_by', id)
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

    const totalSales = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    const orderCount = orders.length;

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
