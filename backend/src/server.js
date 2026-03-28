/**
 * PharmaLine - B2B Pharmaceutical Marketplace
 * Production-ready Backend Server
 * Version: 2.0.0
 * 
 * This is the main entry point for the PharmaLine backend API.
 * It handles:
 * - Server initialization and graceful shutdown
 * - Cluster mode for multi-core systems
 * - Health checks and monitoring
 * - Error handling and logging
 * - Process management
 */

import 'dotenv/config';
import http from 'http';
import https from 'https';
import fs from 'fs';
import path from 'path';
import cluster from 'cluster';
import os from 'os';
import { fileURLToPath } from 'url';
import app from './app.js';
import logger from './config/logger.js';
import redis from './config/redis.js';
import sequelize from './config/database.js';
import configureSocket from './config/socket.js';
import { gracefulShutdown, setupProcessHandlers } from './utils/processHandlers.js';
import { startMetricsServer } from './utils/metrics.js';
import { initWorkers } from './workers/index.js';
import { initKafka } from './config/kafka.js';
import { initBlockchain } from './blockchain/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Server configuration
const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  host: process.env.HOST || '0.0.0.0',
  env: process.env.NODE_ENV || 'development',
  cluster: process.env.CLUSTER_MODE === 'true',
  workers: parseInt(process.env.WORKERS || os.cpus().length, 10),
  ssl: process.env.SSL_ENABLED === 'true',
  sslKey: process.env.SSL_KEY_PATH || path.join(__dirname, '../ssl/private.key'),
  sslCert: process.env.SSL_CERT_PATH || path.join(__dirname, '../ssl/certificate.crt'),
  sslCa: process.env.SSL_CA_PATH || path.join(__dirname, '../ssl/ca_bundle.crt'),
  shutdownTimeout: parseInt(process.env.SHUTDOWN_TIMEOUT || '30000', 10),
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT || '120000', 10),
  keepAliveTimeout: parseInt(process.env.KEEP_ALIVE_TIMEOUT || '65000', 10),
  headersTimeout: parseInt(process.env.HEADERS_TIMEOUT || '66000', 10),
  maxConnections: parseInt(process.env.MAX_CONNECTIONS || '1000', 10),
  trustProxy: process.env.TRUST_PROXY === 'true'
};

/**
 * Create HTTP/HTTPS server
 */
const createServer = () => {
  let server;

  if (config.ssl && config.env === 'production') {
    try {
      const sslOptions = {
        key: fs.readFileSync(config.sslKey),
        cert: fs.readFileSync(config.sslCert),
        ca: fs.readFileSync(config.sslCa),
        requestCert: false,
        rejectUnauthorized: false
      };
      server = https.createServer(sslOptions, app);
      logger.info('🔒 HTTPS server configured with SSL certificates');
    } catch (error) {
      logger.error('Failed to load SSL certificates:', error);
      logger.warn('⚠️ Falling back to HTTP server');
      server = http.createServer(app);
    }
  } else {
    server = http.createServer(app);
    logger.info(`🔓 HTTP server configured (${config.env} mode)`);
  }

  // Configure server timeouts
  server.requestTimeout = config.requestTimeout;
  server.keepAliveTimeout = config.keepAliveTimeout;
  server.headersTimeout = config.headersTimeout;
  server.maxConnections = config.maxConnections;

  return server;
};

/**
 * Initialize Socket.IO with server
 */
const initializeSocket = (server) => {
  const io = configureSocket(server);
  app.set('io', io);
  logger.info('🔌 Socket.IO initialized');
  return io;
};

/**
 * Check database connection
 */
const checkDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ Database connection established');
    
    // Sync models (only in development)
    if (config.env === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('📊 Database models synchronized');
    }
  } catch (error) {
    logger.error('❌ Database connection failed:', error);
    throw error;
  }
};

/**
 * Check Redis connection
 */
const checkRedis = async () => {
  try {
    await redis.ping();
    logger.info('✅ Redis connection established');
  } catch (error) {
    logger.error('❌ Redis connection failed:', error);
    throw error;
  }
};

/**
 * Initialize all services
 */
const initializeServices = async () => {
  const services = [];
  const startTime = Date.now();

  // Core services (required)
  services.push({ name: 'Database', init: checkDatabase, required: true });
  services.push({ name: 'Redis', init: checkRedis, required: true });

  // Optional services
  if (process.env.KAFKA_ENABLED === 'true') {
    services.push({ 
      name: 'Kafka', 
      init: initKafka, 
      required: process.env.KAFKA_REQUIRED === 'true' 
    });
  }

  if (process.env.BLOCKCHAIN_ENABLED === 'true') {
    services.push({ 
      name: 'Blockchain', 
      init: initBlockchain, 
      required: process.env.BLOCKCHAIN_REQUIRED === 'true' 
    });
  }

  if (process.env.WORKERS_ENABLED === 'true') {
    services.push({ 
      name: 'Workers', 
      init: () => initWorkers(app), 
      required: false 
    });
  }

  // Initialize services in parallel
  const results = await Promise.allSettled(
    services.map(async (service) => {
      try {
        await service.init();
        return { name: service.name, success: true, required: service.required };
      } catch (error) {
        logger.error(`Service initialization failed: ${service.name}`, error);
        return { name: service.name, success: false, required: service.required, error };
      }
    })
  );

  // Check for failed required services
  const failedRequired = results
    .filter(r => r.status === 'fulfilled' && !r.value.success && r.value.required)
    .map(r => r.value.name);

  if (failedRequired.length > 0) {
    throw new Error(`Required services failed: ${failedRequired.join(', ')}`);
  }

  const initTime = Date.now() - startTime;
  logger.info(`🚀 All services initialized in ${initTime}ms`);

  // Log optional service warnings
  results
    .filter(r => r.status === 'fulfilled' && !r.value.success && !r.value.required)
    .forEach(r => logger.warn(`⚠️ Optional service not available: ${r.value.name}`));
};

/**
 * Start the server
 */
const startServer = (server) => {
  return new Promise((resolve, reject) => {
    server.listen(config.port, config.host, () => {
      const address = server.address();
      const protocol = config.ssl ? 'https' : 'http';
      logger.info(`
╔══════════════════════════════════════════════════════════════╗
║                     PharmaLine Server                         ║
╠══════════════════════════════════════════════════════════════╣
║  Status:     ✅ Running                                       ║
║  Environment: ${config.env.padEnd(40)}║
║  URL:        ${protocol}://${config.host === '0.0.0.0' ? 'localhost' : config.host}:${config.port}/  ║
║  API Docs:   ${protocol}://${config.host === '0.0.0.0' ? 'localhost' : config.host}:${config.port}/api-docs  ║
║  Health:     ${protocol}://${config.host === '0.0.0.0' ? 'localhost' : config.host}:${config.port}/health  ║
║  Metrics:    ${protocol}://${config.host === '0.0.0.0' ? 'localhost' : config.host}:${config.port}/metrics  ║
║  Process ID: ${process.pid.toString().padEnd(41)}║
║  Node.js:    ${process.version.padEnd(42)}║
║  Memory:     ${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB RSS / ${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB Heap  ║
╚══════════════════════════════════════════════════════════════╝
      `);
      resolve(server);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${config.port} is already in use`);
      } else if (error.code === 'EACCES') {
        logger.error(`❌ Permission denied for port ${config.port}`);
      } else {
        logger.error('❌ Server error:', error);
      }
      reject(error);
    });
  });
};

/**
 * Run in cluster mode
 */
const runCluster = () => {
  if (cluster.isPrimary) {
    logger.info(`👑 Primary process ${process.pid} is running`);
    logger.info(`🖥️  Creating ${config.workers} worker processes...`);

    // Fork workers
    for (let i = 0; i < config.workers; i++) {
      cluster.fork();
    }

    // Handle worker events
    cluster.on('online', (worker) => {
      logger.info(`✅ Worker ${worker.process.pid} is online`);
    });

    cluster.on('exit', (worker, code, signal) => {
      logger.warn(`⚠️ Worker ${worker.process.pid} died (${signal || code})`);
      
      if (!worker.exitedAfterDisconnect) {
        logger.info('🔄 Restarting worker...');
        cluster.fork();
      }
    });

    cluster.on('disconnect', (worker) => {
      logger.info(`📡 Worker ${worker.process.pid} disconnected`);
    });

    // Graceful shutdown of all workers
    const shutdownCluster = async () => {
      logger.info('🛑 Shutting down cluster...');
      
      for (const id in cluster.workers) {
        cluster.workers[id].kill();
      }
      
      process.exit(0);
    };

    process.on('SIGTERM', shutdownCluster);
    process.on('SIGINT', shutdownCluster);

  } else {
    // Worker process
    runWorker();
  }
};

/**
 * Run a single worker (or primary in non-cluster mode)
 */
const runWorker = async () => {
  try {
    // Create server
    const server = createServer();
    
    // Initialize Socket.IO
    const io = initializeSocket(server);
    
    // Initialize all services
    await initializeServices();
    
    // Start metrics server (optional, separate port)
    if (process.env.METRICS_ENABLED === 'true') {
      await startMetricsServer();
    }
    
    // Setup process handlers
    setupProcessHandlers(server, {
      timeout: config.shutdownTimeout,
      cleanup: async () => {
        await gracefulShutdown(server, sequelize, redis);
      }
    });
    
    // Start the server
    await startServer(server);
    
    // Log memory usage periodically (in development)
    if (config.env === 'development') {
      setInterval(() => {
        const mem = process.memoryUsage();
        logger.debug(`Memory: RSS ${Math.round(mem.rss / 1024 / 1024)} MB, Heap ${Math.round(mem.heapUsed / 1024 / 1024)}/${Math.round(mem.heapTotal / 1024 / 1024)} MB`);
      }, 30000);
    }
    
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Main execution
 */
const main = async () => {
  try {
    // Print startup banner
    logger.info(`
   _____ _                      _    _      _      
  |  _  | |_ _ _ ___ ___ ___   |_|  | |_ ___|_|___ 
  |   __|   | | |   | . | -_|   _   | . | -_| |_ -|
  |__|  |_|_|___|_|_|_  |___|  |_|  |___|___|_|___|
                    |___|                            
    `);

    logger.info(`🚀 PharmaLine Backend v${process.env.npm_package_version || '2.0.0'}`);
    logger.info(`📦 Environment: ${config.env}`);
    logger.info(`⚙️  Configuration: Cluster=${config.cluster}, Workers=${config.workers}, SSL=${config.ssl}`);
    
    // Start server
    if (config.cluster && config.env === 'production') {
      runCluster();
    } else {
      await runWorker();
    }
    
  } catch (error) {
    logger.error('❌ Fatal error during startup:', error);
    process.exit(1);
  }
};

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('💥 Uncaught Exception:', error);
  
  // Log error details
  if (error.stack) {
    logger.error('Stack:', error.stack);
  }
  
  // Attempt graceful shutdown
  gracefulShutdown(null, sequelize, redis)
    .then(() => process.exit(1))
    .catch(() => process.exit(1));
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('💥 Unhandled Rejection at:', promise);
  logger.error('💥 Reason:', reason);
  
  // Attempt graceful shutdown
  gracefulShutdown(null, sequelize, redis)
    .then(() => process.exit(1))
    .catch(() => process.exit(1));
});

// Start the application
main();

// Export for testing purposes
export default app;