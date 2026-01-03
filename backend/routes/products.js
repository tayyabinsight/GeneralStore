import express from 'express';
import { supabase } from '../config/supabase.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { search, category, active } = req.query;

    let query = supabase
      .from('products')
      .select(`
        *,
        inventory (
          quantity,
          min_stock_level
        )
      `);

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,barcode.ilike.%${search}%`);
    }

    if (category) {
      query = query.eq('category', category);
    }

    if (active !== undefined) {
      query = query.eq('is_active', active === 'true');
    }

    query = query.order('name', { ascending: true });

    const { data, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch products', 400);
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
      .from('products')
      .select(`
        *,
        inventory (*)
      `)
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new AppError('Product not found', 404);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const {
      name,
      sku,
      barcode,
      description,
      category,
      unit_price,
      cost_price,
      tax_rate,
      initial_quantity,
      min_stock_level
    } = req.body;

    if (!name || !sku || !unit_price) {
      throw new AppError('Name, SKU, and price are required', 400);
    }

    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        name,
        sku,
        barcode,
        description,
        category,
        unit_price,
        cost_price,
        tax_rate,
        created_by: req.user.id
      })
      .select()
      .single();

    if (productError) {
      throw new AppError(productError.message, 400);
    }

    const { error: inventoryError } = await supabase
      .from('inventory')
      .insert({
        product_id: product.id,
        quantity: initial_quantity || 0,
        min_stock_level: min_stock_level || 10
      });

    if (inventoryError) {
      throw new AppError('Failed to create inventory record', 400);
    }

    if (initial_quantity && initial_quantity > 0) {
      await supabase
        .from('inventory_history')
        .insert({
          product_id: product.id,
          quantity_change: initial_quantity,
          quantity_after: initial_quantity,
          transaction_type: 'stock_in',
          notes: 'Initial stock',
          created_by: req.user.id
        });
    }

    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.created_by;

    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new AppError('Failed to update product', 400);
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

    const { error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      throw new AppError('Failed to delete product', 400);
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/barcode/:barcode', authenticate, async (req, res, next) => {
  try {
    const { barcode } = req.params;

    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        inventory (*)
      `)
      .eq('barcode', barcode)
      .eq('is_active', true)
      .single();

    if (error || !data) {
      throw new AppError('Product not found', 404);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.get('/categories/list', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .not('category', 'is', null)
      .eq('is_active', true);

    if (error) {
      throw new AppError('Failed to fetch categories', 400);
    }

    const categories = [...new Set(data.map(p => p.category))].sort();

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
});

export default router;
