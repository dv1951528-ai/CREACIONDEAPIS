const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /api/weather:
 *   get:
 *     summary: Obtener clima (Simulación)
 *     tags: [Clima]
 *     parameters:
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *         required: true
 *     responses:
 *       200:
 *         description: Datos del clima
 */
router.get('/', (req, res) => {
  const { city } = req.query;
  if (!city) return res.status(400).json({ message: 'Ciudad requerida' });
  
  // Simulador
  const temp = Math.floor(Math.random() * (35 - 5 + 1) + 5);
  const conditions = ['Soleado', 'Nublado', 'Lluvia', 'Tormenta'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  
  setTimeout(() => {
    res.json({
      city,
      temperature: temp + '°C',
      condition,
      humidity: Math.floor(Math.random() * 100) + '%'
    });
  }, 1000);
});

module.exports = router;
