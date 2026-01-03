import express from 'express';
import { supabase } from '../config/supabase.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = express.Router();

router.post('/scan', authenticate, async (req, res, next) => {
  try {
    const { barcode, scan_type = 'manual' } = req.body;

    if (!barcode) {
      throw new AppError('Barcode is required', 400);
    }

    const { data: product, error: productError } = await supabase
      .from('products')
      .select(`
        *,
        inventory (*)
      `)
      .eq('barcode', barcode)
      .eq('is_active', true)
      .maybeSingle();

    if (productError) {
      throw new AppError('Error scanning barcode', 400);
    }

    if (!product) {
      const { data: barcodeMapping } = await supabase
        .from('barcode_mappings')
        .select(`
          product_id,
          products (
            *,
            inventory (*)
          )
        `)
        .eq('barcode', barcode)
        .maybeSingle();

      if (!barcodeMapping || !barcodeMapping.products) {
        return res.status(404).json({
          success: false,
          message: 'Product not found for this barcode'
        });
      }

      await supabase
        .from('scan_history')
        .insert({
          product_id: barcodeMapping.products.id,
          barcode,
          scan_type,
          scanned_by: req.user.id
        });

      return res.json({
        success: true,
        data: barcodeMapping.products
      });
    }

    await supabase
      .from('scan_history')
      .insert({
        product_id: product.id,
        barcode,
        scan_type,
        scanned_by: req.user.id
      });

    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
});

router.post('/add-mapping', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { product_id, barcode, barcode_type, is_primary = false } = req.body;

    if (!product_id || !barcode) {
      throw new AppError('Product ID and barcode are required', 400);
    }

    const { data, error } = await supabase
      .from('barcode_mappings')
      .insert({
        product_id,
        barcode,
        barcode_type,
        is_primary,
        created_by: req.user.id
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new AppError('This barcode is already mapped to a product', 400);
      }
      throw new AppError('Failed to add barcode mapping', 400);
    }

    res.status(201).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.get('/mappings/:product_id', authenticate, async (req, res, next) => {
  try {
    const { product_id } = req.params;

    const { data, error } = await supabase
      .from('barcode_mappings')
      .select('*')
      .eq('product_id', product_id);

    if (error) {
      throw new AppError('Failed to fetch barcode mappings', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/mappings/:id', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('barcode_mappings')
      .delete()
      .eq('id', id);

    if (error) {
      throw new AppError('Failed to delete barcode mapping', 400);
    }

    res.json({
      success: true,
      message: 'Barcode mapping deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

router.get('/scan-history', authenticate, authorize('admin', 'manager'), async (req, res, next) => {
  try {
    const { limit = 50, offset = 0, product_id } = req.query;

    let query = supabase
      .from('scan_history')
      .select(`
        *,
        products (name, sku),
        users (full_name)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + parseInt(limit) - 1);

    if (product_id) {
      query = query.eq('product_id', product_id);
    }

    const { data, error } = await query;

    if (error) {
      throw new AppError('Failed to fetch scan history', 400);
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

export default router;
