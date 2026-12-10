import { Router } from 'express';
import Product from '../models/Product.js';
import authMiddleware from '../middleware/auth.js';

const router = Router();
const ALLOWED_FIELDS = ['name', 'description', 'specs', 'price', 'condition', 'image'];

function pickProductFields(body) {
  const data = {};
  if (!body || typeof body !== 'object') return data;

  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  return data;
}

function handleRouteError(res, error, fallbackMessage) {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }
  console.error(`${fallbackMessage}:`, error.message);
  return res.status(500).json({ message: fallbackMessage });
}

router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    handleRouteError(res, error, 'Failed to fetch products');
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const product = await Product.create(pickProductFields(req.body));
    res.status(201).json(product);
  } catch (error) {
    handleRouteError(res, error, 'Failed to create product');
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  const id = req.params.id?.trim();
  if (!id) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  const updates = pickProductFields(req.body);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No valid product fields provided' });
  }

  try {
    const updatedProduct = await Product.findByIdAndUpdate(id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(updatedProduct);
  } catch (error) {
    handleRouteError(res, error, 'Failed to update product');
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const id = req.params.id?.trim();
  if (!id) {
    return res.status(400).json({ message: 'Invalid product ID' });
  }

  try {
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted', product: deletedProduct });
  } catch (error) {
    handleRouteError(res, error, 'Failed to delete product');
  }
});

export default router;
