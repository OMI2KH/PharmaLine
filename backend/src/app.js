/**
 * PharmaLine - Express Application Configuration
 * Version: 2.0.0
 * 
 * This file configures the Express application with:
 * - Middleware (security, parsing, compression, etc.)
 * - Routes
 * - Error handling
 * - Request logging
 * - Rate limiting
 * - CORS configuration
 */

import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import Redis from 'ioredis';
import fileUpload from 'express-fileupload';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import hpp from 'hpp';
import { v4 as uuidv4 } from 'uuid';

import logger from './config/logger.js';
import redis from './config/redis.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { authenticate } from './middleware/auth.js';
import { apiLimiter, authLimiter, uploadLimiter } from './middleware/rateLimit.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import pharmacyRoutes from './routes/pharmacyRoutes.js';
import drugRoutes from './routes/drugRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import shipmentRoutes from './routes/shipmentRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import efdaRoutes from './routes/efdaRoutes.js';
import blockchainRoutes from './routes/blockchainRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

// Initialize Express app
const app = express();

// Request ID middleware
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production',
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'];
    
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposedHeaders: ['X-Request-ID'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET));

// Compression
app.use(compression());

// File upload
app.use(fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  useTempFiles: true,
  tempFileDir: '/tmp/',
  createParentPath: true,
  abortOnLimit: true,
  responseOnLimit: 'File size limit exceeded'
}));

// Data sanitization against NoSQL injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Prevent parameter pollution
app.use(hpp({
  whitelist: [
    'price', 'rating', 'category', 'region', 'city',
    'page', 'limit', 'sort', 'order', 'fields'
  ]
}));

// Session configuration
if (process.env.SESSION_ENABLED === 'true') {
  const sessionStore = new Redis({
    client: redis,
    prefix: 'sess:'
  });

  app.use(session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'pharmaline-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax'
    },
    name: 'pharmaline.sid'
  }));
}

// Request logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => {
        logger.info(message.trim());
      }
    },
    skip: (req, res) => {
      // Skip health check endpoints in logs
      return req.path === '/health' || req.path === '/metrics';
    }
  }));
}

// Performance monitoring
app.use((req, res, next) => {
  const start = process.hrtime();
  
  res.on('finish', () => {
    const [seconds, nanoseconds] = process.hrtime(start);
    const duration = seconds * 1000 + nanoseconds / 1000000;
    
    logger.debug(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration.toFixed(2)}ms`);
    
    // Track slow requests
    if (duration > 1000) {
      logger.warn(`Slow request detected: ${req.method} ${req.originalUrl} - ${duration.toFixed(2)}ms`);
    }
  });
  
  next();
});

// Rate limiting by IP
app.use('/api', apiLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/upload', uploadLimiter);

// Static files
app.use('/uploads', express.static('uploads', {
  maxAge: '30d',
  immutable: true
}));

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', authenticate, userRoutes);
app.use('/api/v1/pharmacies', pharmacyRoutes);
app.use('/api/v1/drugs', drugRoutes);
app.use('/api/v1/orders', authenticate, orderRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/shipments', authenticate, shipmentRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/notifications', authenticate, notificationRoutes);
app.use('/api/v1/subscriptions', authenticate, subscriptionRoutes);
app.use('/api/v1/analytics', authenticate, analyticsRoutes);
app.use('/api/v1/admin', authenticate, adminRoutes);
app.use('/api/v1/efda', authenticate, efdaRoutes);
app.use('/api/v1/blockchain', blockchainRoutes);
app.use('/api/v1/ai', aiRoutes);

// Webhook routes (no authentication, raw body needed)
app.use('/api/v1/webhooks', express.raw({ type: 'application/json' }), webhookRoutes);

// Health check routes (no authentication)
app.use('/health', healthRoutes);
app.use('/metrics', healthRoutes);

// API documentation
if (process.env.NODE_ENV !== 'production' || process.env.SERVE_DOCS === 'true') {
  import('./swagger/swagger.js').then(({ swaggerUi, specs }) => {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
      explorer: true,
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'PharmaLine API Documentation',
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true
      }
    }));
    logger.info('📚 API Documentation available at /api-docs');
  });
}

// Test route
app.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'PharmaLine API is running',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '2.0.0',
    environment: process.env.NODE_ENV,
    requestId: req.id
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'PharmaLine API',
    version: process.env.npm_package_version || '2.0.0',
    description: 'Verified B2B Pharmaceutical Marketplace',
    documentation: '/api-docs',
    health: '/health',
    metrics: '/metrics',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use(notFound);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;