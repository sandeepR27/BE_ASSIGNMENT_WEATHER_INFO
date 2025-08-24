require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const db = require('./config/database');
const weatherRoutes = require('./routes/weatherRoutes');
const { healthCheck, getApiInfo } = require('./controllers/weatherController');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// swagger config
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Weather Information API',
      version: '1.0.0',
      description: 'A REST API for retrieving weather information by pincode and date',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development server'
      }
    ]
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.'
  }
});

// middleware
app.use(helmet());
app.use(cors());
app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// swagger docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// health check
app.get('/health', healthCheck);

// api routes
app.use('/api', weatherRoutes);

// root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Weather Information API',
    version: '1.0.0',
    documentation: '/api-docs',
    health: '/health',
    api: '/api/info'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    availableEndpoints: {
      root: '/',
      health: '/health',
      apiInfo: '/api/info',
      weather: '/api/weather?pincode=411014&date=2020-10-15',
      documentation: '/api-docs'
    }
  });
});

// error handling
app.use(errorHandler);

// start server
async function startServer() {
  try {
    await db.initialize();
    
    app.listen(PORT, () => {
      console.log(`1. Weather API server running on port ${PORT}`);
      console.log(`2. API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`3. Health Check: http://localhost:${PORT}/health`);
      console.log(`4. API Info: http://localhost:${PORT}/api/info`);
      console.log(`5.  Weather API: http://localhost:${PORT}/api/weather?pincode=411014&date=2020-10-15`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await db.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down server...');
  await db.close();
  process.exit(0);
});

startServer();

module.exports = app;
