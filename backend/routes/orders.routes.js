const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middlewares/auth.middleware');
const router = express.Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Crear un pedido (Ventas)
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
 *               orderItems:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product: { type: string }
 *                     quantity: { type: number }
 *     responses:
 *       201:
 *         description: Pedido creado
 */
router.post('/', protect, async (req, res) => {
  const { orderItems } = req.body;
  if (!orderItems || orderItems.length === 0) return res.status(400).json({ message: 'No hay productos en el pedido' });

  try {
    let totalPrice = 0;
    const itemsWithPrice = [];
    
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
      
      const itemPrice = product.price * item.quantity;
      totalPrice += itemPrice;
      itemsWithPrice.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price
      });
      
      // Descontar inventario
      product.stock -= item.quantity;
      await product.save();
    }

    const order = new Order({
      user: req.user._id,
      orderItems: itemsWithPrice,
      totalPrice
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Ver mis pedidos
 *     tags: [Productos y Ventas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Mis pedidos
 */
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('orderItems.product', 'name price');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
