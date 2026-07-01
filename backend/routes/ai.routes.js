const express = require('express');
const { protect } = require('../middlewares/auth.middleware');
const router = express.Router();

/**
 * @swagger
 * /api/ai/generate:
 *   post:
 *     summary: Endpoint de IA (Simulación ChatGPT)
 *     tags: [Inteligencia Artificial]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               prompt: { type: string }
 *     responses:
 *       200:
 *         description: Respuesta generada
 */
router.post('/generate', protect, (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ message: 'Prompt requerido' });
  
  setTimeout(() => {
    res.json({
      prompt,
      response: 'Esta es una respuesta simulada por la IA para el prompt: "' + prompt + '". En producción, aquí se conectaría la API de OpenAI, Anthropic o Gemini.'
    });
  }, 2000);
});

module.exports = router;
