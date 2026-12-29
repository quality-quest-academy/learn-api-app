const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const localTraining = process.argv.includes('--qualityquest');
const HOST = localTraining ? '127.0.0.1' : '0.0.0.0';

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Learn API App',
      version: '1.0.0',
      description: 'A simple Express API for managing users and roles',
      contact: {
        name: 'API Support'
      }
    },
    servers: [
      {
        url: process.env.PUBLIC_URL || '/',
        description: 'Current server'
      }
    ],
    components: {
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'role'],
          properties: {
            id: {
              type: 'integer',
              description: 'Auto-generated user ID'
            },
            name: {
              type: 'string',
              description: 'User name'
            },
            role: {
              type: 'string',
              description: 'User role'
            }
          }
        },
        Role: {
          type: 'object',
          required: ['title'],
          properties: {
            id: {
              type: 'integer',
              description: 'Auto-generated role ID'
            },
            title: {
              type: 'string',
              description: 'Role title'
            }
          }
        },
        Product: {
          type: 'object',
          required: ['id', 'title', 'price', 'tags', 'brand'],
          properties: {
            id: { type: 'integer', minimum: 1 },
            title: { type: 'string', minLength: 1, maxLength: 60 },
            price: { type: 'integer', minimum: 0, description: 'Price in PLN' },
            tags: { type: 'array', items: { type: 'string' } },
            brand: {
              type: 'object',
              required: ['name'],
              properties: { name: { type: 'string', minLength: 1 } }
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            }
          }
        }
      }
    }
  },
  apis: [path.join(__dirname, 'server.js')] // Path to the API files
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// In-memory data store
let users = [
  { id: 1, name: "Michal Sroczynski", role: "Content Creator" }
];

let roles = [
  { id: 1, title: "QA Engineer" },
  { id: 2, title: "QA Analyst" },
  { id: 3, title: "Content Creator" }
];

// Deleted IDs must not refer to a different record in another open tab.
let nextUserId = Math.max(...users.map(user => user.id)) + 1;
let nextRoleId = Math.max(...roles.map(role => role.id)) + 1;

const products = [
  { id: 1, title: 'Mysz przewodowa', price: 59, tags: ['mysz', 'USB'], brand: { name: 'Koral' } },
  { id: 2, title: 'Mysz bezprzewodowa', price: 99, tags: ['mysz', 'Bluetooth', 'biuro'], brand: { name: 'Fala' } },
  { id: 3, title: 'Klawiatura', price: 79, tags: ['klawiatura', 'USB'], brand: { name: 'Koral' } },
  { id: 4, title: 'Monitor 24 cale', price: 649, tags: ['monitor', 'HDMI'], brand: { name: 'Koral' } },
  { id: 5, title: 'Słuchawki nauszne', price: 149, tags: ['słuchawki', 'USB'], brand: { name: 'Fala' } },
  { id: 6, title: 'Kamera internetowa', price: 199, tags: ['kamera', 'USB'], brand: { name: 'Koral' } },
  { id: 7, title: 'Mikrofon USB', price: 249, tags: ['mikrofon', 'USB'], brand: { name: 'Fala' } },
  { id: 8, title: 'Głośnik Bluetooth', price: 129, tags: ['głośnik', 'Bluetooth'], brand: { name: 'Fala' } },
  { id: 9, title: 'Dysk zewnętrzny', price: 299, tags: ['dysk', 'USB'], brand: { name: 'Koral' } },
  { id: 10, title: 'Hub USB', price: 139, tags: ['hub', 'USB'], brand: { name: 'Koral' } }
];

// Middleware
app.use(express.json());
app.use(cors());

// Swagger UI
app.get(['/api-docs.json', '/openapi.json'], (req, res) => res.json(swaggerSpec));
app.use(['/api-docs', '/docs'], swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rate limiter for all /api routes: max 100 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api', apiLimiter);

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: List products
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         description: Case-insensitive substring match against the product title
 *       - in: query
 *         name: price_to
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Product summaries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 required: [id, title, price]
 *                 properties:
 *                   id: { type: integer }
 *                   title: { type: string }
 *                   price: { type: integer }
 *       400:
 *         description: price_to must be a number
 */
app.get('/api/products', (req, res) => {
  const { name: search = '', price_to: priceTo } = req.query;
  let matches = products;
  if (typeof search === 'string' && search) {
    const phrase = search.toLocaleLowerCase();
    matches = matches.filter(product => product.title.toLocaleLowerCase().includes(phrase));
  }
  if (priceTo !== undefined) {
    const rawPrice = String(priceTo);
    const limit = Number(rawPrice);
    if (!rawPrice.trim() || !Number.isFinite(limit)) {
      return res.status(400).json({ message: 'price_to must be a number' });
    }
    matches = matches.filter(product => product.price <= limit);
  }
  res.json(matches.map(({ id, title, price }) => ({ id, title, price })));
});

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get a product by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Product details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [message]
 *               properties:
 *                 message: { type: string, example: Product not found }
 */
app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find(item => item.id === id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
});

app.get('/api/training/http/error', (req, res) => {
  res.status(500).json({ message: 'Simulated server error' });
});

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     description: Returns a simple message to confirm the API is running
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: API is running successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: API is running successfully
 */
app.get('/api/health', (req, res) => {
  res.json({ message: 'API is running successfully' });
});

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     description: Retrieve a list of all users
 *     tags:
 *       - Users
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
app.get('/api/users', (req, res) => {
  res.status(200).json(users);
});

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user
 *     description: Create a new user with name and role (max 20 users, oldest non-default users removed if limit reached)
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Smith
 *               role:
 *                 type: string
 *                 example: Developer
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.post('/api/users', (req, res) => {
  const { name, role } = req.body;

  // Validate required fields
  if (!name || typeof role !== 'string' || !role.trim()) {
    return res.status(400).json({ 
      error: 'Missing required fields: name and role are required' 
    });
  }

  // Memory protection: Remove oldest user (except default seed user) if limit reached
  if (users.length >= 20) {
    // Find the first user that is not the default seed user (id: 1)
    const indexToRemove = users.findIndex(user => user.id !== 1);
    if (indexToRemove !== -1) {
      users.splice(indexToRemove, 1);
    }
  }

  // Create new user with auto-incrementing id
  const newUser = {
    id: nextUserId++,
    name,
    role
  };

  users.push(newUser);

  res.status(201).json(newUser);
});

/**
 * @swagger
 * /api/user/{id}:
 *   get:
 *     summary: Get user by ID
 *     description: Retrieve a single user by their ID
 *     tags:
 *       - Users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.get('/api/user/:id', (req, res) => {
  const id = parseInt(req.params.id);

  // Find the user
  const user = users.find(user => user.id === id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.status(200).json(user);
});

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete a user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *     responses:
 *       204:
 *         description: User deleted (no content)
 *       403:
 *         description: Cannot delete the default user
 *       404:
 *         description: User not found
 */
app.delete('/api/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (id === 1) {
    return res.status(403).json({ error: 'System default resources cannot be deleted' });
  }
  const index = users.findIndex(user => user.id === id);
  if (index === -1) return res.status(404).json({ error: 'User not found' });

  users.splice(index, 1);
  res.status(204).end();
});

/**
 * @swagger
 * /api/roles:
 *   get:
 *     summary: Get all roles
 *     description: Retrieve a list of all roles
 *     tags:
 *       - Roles
 *     responses:
 *       200:
 *         description: List of roles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Role'
 */
app.get('/api/roles', (req, res) => {
  res.status(200).json(roles);
});

/**
 * @swagger
 * /api/roles:
 *   post:
 *     summary: Create a new role
 *     description: Create a new role with title (max 20 roles, oldest non-default roles removed if limit reached)
 *     tags:
 *       - Roles
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Senior Developer
 *     responses:
 *       201:
 *         description: Role created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Role'
 *       400:
 *         description: Missing required fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.post('/api/roles', (req, res) => {
  const { title } = req.body;

  // QualityQuest L9A: only local role creation accepts exactly three ASCII spaces.
  const trainingTitle = localTraining && title === '   ';
  if (typeof title !== 'string' || (!title.trim() && !trainingTitle)) {
    return res.status(400).json({ 
      error: 'Missing required fields: title is required' 
    });
  }

  // Memory protection: Remove oldest role (except default seed role) if limit reached
  if (roles.length >= 20) {
    // Find the first role that is not the default seed role (id: 1)
    const indexToRemove = roles.findIndex(role => role.id !== 1);
    if (indexToRemove !== -1) {
      roles.splice(indexToRemove, 1);
    }
  }

  // Create new role with auto-incrementing id
  const newRole = {
    id: nextRoleId++,
    title
  };

  roles.push(newRole);

  res.status(201).json(newRole);
});

/**
 * @swagger
 * /api/roles/{id}:
 *   delete:
 *     summary: Delete a role
 *     description: Delete a role by ID (system default role with ID 1 cannot be deleted)
 *     tags:
 *       - Roles
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Role ID to delete
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Role deleted successfully
 *                 role:
 *                   $ref: '#/components/schemas/Role'
 *       403:
 *         description: Cannot delete system default role
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Role not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.delete('/api/roles/:id', (req, res) => {
  const id = parseInt(req.params.id);

  // Block deletion of the default role (id: 1)
  if (id === 1) {
    return res.status(403).json({ 
      error: 'System default resources cannot be deleted' 
    });
  }

  // Find the role index
  const roleIndex = roles.findIndex(role => role.id === id);

  if (roleIndex === -1) {
    return res.status(404).json({ error: 'Role not found' });
  }

  // Remove the role
  const deletedRole = roles.splice(roleIndex, 1)[0];

  res.status(200).json({ message: 'Role deleted successfully', role: deletedRole });
});

// Serve static frontend build
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDistPath));

app.get('/product-of-the-day', (req, res) => {
  res.redirect(302, '/products/2');
});

// SPA fallback — must be after all API routes and Swagger
// Regex excludes /api/* and /api-docs to avoid intercepting API/Swagger requests
app.get(/^\/(?!api\/|api-docs).*/, (req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`Server is running on http://${HOST}:${PORT}`);
});
