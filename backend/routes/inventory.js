import express from 'express';
import { supabase } from '../config/supabase.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { low_stock } = req.query;

    let query = supabase
      .from('inventory')
      .select(`
        *,
        products (
          id,
          name,
          sku,
          barcode,
          category,
          unit_price,
          is_active
        )
      `)
      .eq('products.is_active', true);

    if (low_stock === 'true') {
      query = query.filter('quantity', 'lt', supabase.raw('min_stock_level'));
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch inventory', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.get('/alerts', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('inventory')
      .select(`
        *,
        products (
          id,
          name,
          sku,
          category
        )
      `)
      .filter('quantity', 'lt', supabase.raw('min_stock_level'))
      .eq('products.is_active', true);

    if (error) {
      throw new AppError('Failed to fetch alerts', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.post('/stock-in', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { product_id, quantity, notes } = req.body;

    if (!product_id || !quantity || quantity <= 0) {
      throw new AppError('Valid product ID and quantity are required', 400);
    }

    const { data: currentInventory, error: inventoryError } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', product_id)
      .single();

    if (inventoryError) {
      throw new AppError('Product inventory not found', 404);
    }

    const newQuantity = currentInventory.quantity + quantity;

    const { error: updateError } = await supabase
      .from('inventory')
      .update({
        quantity: newQuantity,
        last_restock_date: new Date().toISOString(),
        last_restock_quantity: quantity
      })
      .eq('product_id', product_id);

    if (updateError) {
      throw new AppError('Failed to update inventory', 400);
    }

    await supabase
      .from('inventory_history')
      .insert({
        product_id,
        quantity_change: quantity,
        quantity_after: newQuantity,
        transaction_type: 'stock_in',
        notes,
        created_by: req.user.id
      });

    res.json({
      success: true,
      message: 'Stock added successfully',
      data: { new_quantity: newQuantity }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/stock-out', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { product_id, quantity, notes } = req.body;

    if (!product_id || !quantity || quantity <= 0) {
      throw new AppError('Valid product ID and quantity are required', 400);
    }

    const { data: currentInventory, error: inventoryError } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', product_id)
      .single();

    if (inventoryError) {
      throw new AppError('Product inventory not found', 404);
    }

    if (currentInventory.quantity < quantity) {
      throw new AppError('Insufficient stock', 400);
    }

    const newQuantity = currentInventory.quantity - quantity;

    const { error: updateError } = await supabase
      .from('inventory')
      .update({ quantity: newQuantity })
      .eq('product_id', product_id);

    if (updateError) {
      throw new AppError('Failed to update inventory', 400);
    }

    await supabase
      .from('inventory_history')
      .insert({
        product_id,
        quantity_change: -quantity,
        quantity_after: newQuantity,
        transaction_type: 'stock_out',
        notes,
        created_by: req.user.id
      });

    res.json({
      success: true,
      message: 'Stock removed successfully',
      data: { new_quantity: newQuantity }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/adjust', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { product_id, new_quantity, notes } = req.body;

    if (!product_id || new_quantity === undefined || new_quantity < 0) {
      throw new AppError('Valid product ID and quantity are required', 400);
    }

    const { data: currentInventory, error: inventoryError } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('product_id', product_id)
      .single();

    if (inventoryError) {
      throw new AppError('Product inventory not found', 404);
    }

    const quantityChange = new_quantity - currentInventory.quantity;

    const { error: updateError } = await supabase
      .from('inventory')
      .update({ quantity: new_quantity })
      .eq('product_id', product_id);

    if (updateError) {
      throw new AppError('Failed to update inventory', 400);
    }

    await supabase
      .from('inventory_history')
      .insert({
        product_id,
        quantity_change: quantityChange,
        quantity_after: new_quantity,
        transaction_type: 'adjustment',
        notes,
        created_by: req.user.id
      });

    res.json({
      success: true,
      message: 'Inventory adjusted successfully',
      data: { new_quantity }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history/:product_id', authenticate, async (req, res, next) => {
  try {
    const { product_id } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const { data, error } = await supabase
      .from('inventory_history')
      .select(`
        *,
        users (
          full_name,
          email
        )
      `)
      .eq('product_id', product_id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw new AppError('Failed to fetch inventory history', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.get('/value', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select(`
        cost_price,
        unit_price,
        inventory (quantity)
      `)
      .eq('is_active', true);

    if (error) {
      throw new AppError('Failed to calculate inventory value', 400);
    }

    let totalCostValue = 0;
    let totalRetailValue = 0;

    products.forEach(product => {
      const quantity = product.inventory?.[0]?.quantity || 0;
      totalCostValue += (product.cost_price || 0) * quantity;
      totalRetailValue += product.unit_price * quantity;
    });

    res.json({
      success: true,
      data: {
        total_cost_value: totalCostValue.toFixed(2),
        total_retail_value: totalRetailValue.toFixed(2),
        potential_profit: (totalRetailValue - totalCostValue).toFixed(2)
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
