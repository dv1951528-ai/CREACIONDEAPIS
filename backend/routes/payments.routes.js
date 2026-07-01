const express = require('express');
const Order = require('../models/Order');
const { protect } = require('../middlewares/auth.middleware');
const router = express.Router();

/**
 * @swagger
 * /api/payments/process:
 *   post:
 *     summary: Simular el procesamiento de un pago
 *     tags: [Pagos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               orderId: { type: string }
 *               paymentMethod: { type: string }
 *     responses:
 *       200:
 *         description: Pago procesado
 */
router.post('/process', protect, async (req, res) => {
  const { orderId, paymentMethod } = req.body;
  try {
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });
    
    if (order.isPaid) return res.status(400).json({ message: 'El pedido ya fue pagado' });

    // Simular conexión a pasarela como Stripe/PayPal
    setTimeout(async () => {
      order.isPaid = true;
      order.paidAt = Date.now();
      const updatedOrder = await order.save();
      res.json({ message: 'Pago procesado exitosamente mediante ' + paymentMethod, order: updatedOrder });
    }, 1500); // Simulamos latencia
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
