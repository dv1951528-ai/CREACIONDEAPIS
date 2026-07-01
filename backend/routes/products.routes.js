const express = require('express');
const Product = require('../models/Product');
const { protect, admin } = require('../middlewares/auth.middleware');
const router = express.Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Obtener el catálogo de productos
 *     tags: [Productos y Ventas]
 *     responses:
 *       200:
 *         description: Catálogo
 */
router.get('/', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crear un nuevo producto (Admin)
 *     tags: [Productos y Ventas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               stock: { type: number }
 *               category: { type: string }
 *     responses:
 *       201:
 *         description: Creado
 */
router.post('/', protect, admin, async (req, res) => {
  try {
    const product = new Product(req.body);
    const created = await product.save();
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
