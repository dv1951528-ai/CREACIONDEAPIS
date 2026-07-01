const fs = require('fs');
const path = require('path');

const write = (filePath, content) => {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n');
};

// Models
write('backend/models/User.js', `
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
`);

write('backend/models/Task.js', `
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
`);

write('backend/models/Product.js', `
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  stock: { type: Number, required: true, default: 0 },
  category: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
`);

write('backend/models/Order.js', `
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true },
      price: { type: Number, required: true }
    }
  ],
  totalPrice: { type: Number, required: true, default: 0.0 },
  isPaid: { type: Boolean, required: true, default: false },
  paidAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
`);

// Middlewares
write('backend/middlewares/auth.middleware.js', `
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'No autorizado, token fallido' });
    }
  } else {
    res.status(401).json({ message: 'No autorizado, no hay token' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'No autorizado como administrador' });
  }
};

module.exports = { protect, admin };
`);

// Routes
write('backend/routes/auth.routes.js', `
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middlewares/auth.middleware');
const router = express.Router();

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'secret_key', { expiresIn: '30d' });

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               role: { type: string }
 *     responses:
 *       201:
 *         description: Creado
 */
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'El usuario ya existe' });
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, token: generateToken(user._id) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: OK
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: generateToken(user._id) });
    } else {
      res.status(401).json({ message: 'Email o contraseña inválidos' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Obtener perfil actual
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/me', protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;
`);

write('backend/routes/users.routes.js', `
const express = require('express');
const User = require('../models/User');
const { protect, admin } = require('../middlewares/auth.middleware');
const router = express.Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Obtener todos los usuarios (Admin)
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 */
router.get('/', protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Obtener un usuario por ID
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Perfil de usuario
 */
router.get('/:id', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (user) res.json(user);
    else res.status(404).json({ message: 'Usuario no encontrado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
`);

write('backend/routes/tasks.routes.js', `
const express = require('express');
const Task = require('../models/Task');
const { protect } = require('../middlewares/auth.middleware');
const router = express.Router();

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Obtener las tareas del usuario
 *     tags: [Tareas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de tareas
 */
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Crear una nueva tarea
 *     tags: [Tareas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *     responses:
 *       201:
 *         description: Tarea creada
 */
router.post('/', protect, async (req, res) => {
  const { title, description } = req.body;
  try {
    const task = new Task({ user: req.user._id, title, description });
    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Actualizar una tarea
 *     tags: [Tareas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               completed: { type: boolean }
 *     responses:
 *       200:
 *         description: Tarea actualizada
 */
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tarea no encontrada' });
    if (task.user.toString() !== req.user._id.toString()) return res.status(401).json({ message: 'No autorizado' });

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    if (req.body.completed !== undefined) task.completed = req.body.completed;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Eliminar una tarea
 *     tags: [Tareas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Tarea eliminada
 */
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tarea no encontrada' });
    if (task.user.toString() !== req.user._id.toString()) return res.status(401).json({ message: 'No autorizado' });

    await task.deleteOne();
    res.json({ message: 'Tarea eliminada' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
`);

write('backend/routes/products.routes.js', `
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
`);

write('backend/routes/orders.routes.js', `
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
`);

write('backend/routes/payments.routes.js', `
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
`);

write('backend/routes/weather.routes.js', `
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
`);

write('backend/routes/ai.routes.js', `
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
`);

console.log('Backend routes and models generated successfully.');
