/**
 * Metrics Collection for Prometheus
 * Version: 2.0.0
 * 
 * This module provides:
 * - Prometheus metrics endpoint
 * - Custom metrics for monitoring
 * - Performance tracking
 * - Business metrics
 */

import prometheus from 'prom-client';
import express from 'express';
import logger from '../config/logger.js';

// Create a Registry
const register = new prometheus.Registry();

// Add default metrics (CPU, memory, etc.)
prometheus.collectDefaultMetrics({
  register,
  prefix: 'pharmaline_',
  gcDurationBuckets: [0.001, 0.01, 0.1, 1, 2, 5]
});

// Custom metrics

// HTTP request duration
const httpRequestDuration = new prometheus.Histogram({
  name: 'pharmaline_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});
register.registerMetric(httpRequestDuration);

// HTTP request total
const httpRequestTotal = new prometheus.Counter({
  name: 'pharmaline_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});
register.registerMetric(httpRequestTotal);

// Active connections
const activeConnections = new prometheus.Gauge({
  name: 'pharmaline_active_connections',
  help: 'Number of active connections'
});
register.registerMetric(activeConnections);

// Database query duration
const dbQueryDuration = new prometheus.Histogram({
  name: 'pharmaline_db_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['model', 'operation'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5]
});
register.registerMetric(dbQueryDuration);

// Cache operations
const cacheOperations = new prometheus.Counter({
  name: 'pharmaline_cache_operations_total',
  help: 'Total number of cache operations',
  labelNames: ['operation', 'result']
});
register.registerMetric(cacheOperations);

// Business metrics

// Orders total
const ordersTotal = new prometheus.Counter({
  name: 'pharmaline_orders_total',
  help: 'Total number of orders',
  labelNames: ['status', 'payment_method']
});
register.registerMetric(ordersTotal);

// Revenue total
const revenueTotal = new prometheus.Counter({
  name: 'pharmaline_revenue_total',
  help: 'Total revenue in ETB',
  labelNames: ['currency']
});
register.registerMetric(revenueTotal);

// Users total
const usersTotal = new prometheus.Gauge({
  name: 'pharmaline_users_total',
  help: 'Total number of users',
  labelNames: ['role', 'status']
});
register.registerMetric(usersTotal);

// Drugs in inventory
const drugsInventory = new prometheus.Gauge({
  name: 'pharmaline_drugs_inventory_total',
  help: 'Total number of drugs in inventory',
  labelNames: ['category', 'status']
});
register.registerMetric(drugsInventory);

// Expiring drugs
const expiringDrugs = new prometheus.Gauge({
  name: 'pharmaline_expiring_drugs_total',
  help: 'Number of drugs expiring within 30 days'
});
register.registerMetric(expiringDrugs);

// Verification status
const verificationStatus = new prometheus.Gauge({
  name: 'pharmaline_verification_status',
  help: 'User verification status',
  labelNames: ['status']
});
register.registerMetric(verificationStatus);

// Payment processing
const paymentProcessing = new prometheus.Histogram({
  name: 'pharmaline_payment_processing_seconds',
  help: 'Payment processing time in seconds',
  labelNames: ['gateway', 'status'],
  buckets: [1, 3, 5, 10, 30, 60]
});
register.registerMetric(paymentProcessing);

// Blockchain operations
const blockchainOperations = new prometheus.Counter({
  name: 'pharmaline_blockchain_operations_total',
  help: 'Total number of blockchain operations',
  labelNames: ['operation', 'status']
});
register.registerMetric(blockchainOperations);

// AI predictions
const aiPredictions = new prometheus.Counter({
  name: 'pharmaline_ai_predictions_total',
  help: 'Total number of AI predictions',
  labelNames: ['model', 'type']
});
register.registerMetric(aiPredictions);

// Error rates
const errorTotal = new prometheus.Counter({
  name: 'pharmaline_errors_total',
  help: 'Total number of errors',
  labelNames: ['type', 'code']
});
register.registerMetric(errorTotal);

// Response time by endpoint
const responseTimeByEndpoint = new prometheus.Histogram({
  name: 'pharmaline_response_time_by_endpoint_seconds',
  help: 'Response time by endpoint',
  labelNames: ['endpoint', 'method'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});
register.registerMetric(responseTimeByEndpoint);

// Queue size
const queueSize = new prometheus.Gauge({
  name: 'pharmaline_queue_size',
  help: 'Size of job queues',
  labelNames: ['queue']
});
register.registerMetric(queueSize);

// Worker pool size
const workerPoolSize = new prometheus.Gauge({
  name: 'pharmaline_worker_pool_size',
  help: 'Size of worker pools',
  labelNames: ['pool']
});
register.registerMetric(workerPoolSize);

// Rate limit hits
const rateLimitHits = new prometheus.Counter({
  name: 'pharmaline_rate_limit_hits_total',
  help: 'Total number of rate limit hits',
  labelNames: ['ip']
});
register.registerMetric(rateLimitHits);

// Session count
const sessionCount = new prometheus.Gauge({
  name: 'pharmaline_sessions_total',
  help: 'Total number of active sessions'
});
register.registerMetric(sessionCount);

// API key usage
const apiKeyUsage = new prometheus.Counter({
  name: 'pharmaline_api_key_usage_total',
  help: 'Total number of API key usages',
  labelNames: ['key_id']
});
register.registerMetric(apiKeyUsage);

/**
 * Middleware to track HTTP metrics
 */
export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  
  activeConnections.inc();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    
    httpRequestDuration
      .labels(req.method, route, res.statusCode)
      .observe(duration);
    
    httpRequestTotal
      .labels(req.method, route, res.statusCode)
      .inc();
    
    responseTimeByEndpoint
      .labels(route, req.method)
      .observe(duration);
    
    activeConnections.dec();
  });
  
  next();
};

/**
 * Track database query
 */
export const trackDbQuery = async (model, operation, queryFn) => {
  const start = Date.now();
  
  try {
    const result = await queryFn();
    const duration = (Date.now() - start) / 1000;
    
    dbQueryDuration
      .labels(model, operation)
      .observe(duration);
    
    return result;
  } catch (error) {
    const duration = (Date.now() - start) / 1000;
    
    dbQueryDuration
      .labels(model, operation)
      .observe(duration);
    
    throw error;
  }
};

/**
 * Track cache operation
 */
export const trackCacheOperation = (operation, result) => {
  cacheOperations
    .labels(operation, result ? 'hit' : 'miss')
    .inc();
};

/**
 * Track order
 */
export const trackOrder = (status, paymentMethod) => {
  ordersTotal
    .labels(status, paymentMethod)
    .inc();
};

/**
 * Track revenue
 */
export const trackRevenue = (amount, currency = 'ETB') => {
  revenueTotal
    .labels(currency)
    .inc(amount);
};

/**
 * Update user count
 */
export const updateUserCount = (role, status, count) => {
  usersTotal
    .labels(role, status)
    .set(count);
};

/**
 * Update drug inventory
 */
export const updateDrugInventory = (category, status, count) => {
  drugsInventory
    .labels(category, status)
    .set(count);
};

/**
 * Update expiring drugs
 */
export const updateExpiringDrugs = (count) => {
  expiringDrugs.set(count);
};

/**
 * Update verification status
 */
export const updateVerificationStatus = (status, count) => {
  verificationStatus
    .labels(status)
    .set(count);
};

/**
 * Track payment processing
 */
export const trackPaymentProcessing = (gateway, status, duration) => {
  paymentProcessing
    .labels(gateway, status)
    .observe(duration / 1000); // Convert to seconds
};

/**
 * Track blockchain operation
 */
export const trackBlockchainOperation = (operation, status) => {
  blockchainOperations
    .labels(operation, status)
    .inc();
};

/**
 * Track AI prediction
 */
export const trackAIPrediction = (model, type) => {
  aiPredictions
    .labels(model, type)
    .inc();
};

/**
 * Track error
 */
export const trackError = (type, code = 'unknown') => {
  errorTotal
    .labels(type, code.toString())
    .inc();
};

/**
 * Update queue size
 */
export const updateQueueSize = (queue, size) => {
  queueSize
    .labels(queue)
    .set(size);
};

/**
 * Update worker pool size
 */
export const updateWorkerPoolSize = (pool, size) => {
  workerPoolSize
    .labels(pool)
    .set(size);
};

/**
 * Track rate limit hit
 */
export const trackRateLimitHit = (ip) => {
  rateLimitHits
    .labels(ip)
    .inc();
};

/**
 * Update session count
 */
export const updateSessionCount = (count) => {
  sessionCount.set(count);
};

/**
 * Track API key usage
 */
export const trackApiKeyUsage = (keyId) => {
  apiKeyUsage
    .labels(keyId)
    .inc();
};

/**
 * Get all metrics
 */
export const getMetrics = async () => {
  return await register.metrics();
};

/**
 * Get metrics as JSON
 */
export const getMetricsJSON = async () => {
  return await register.getMetricsAsJSON();
};

/**
 * Reset all metrics (for testing)
 */
export const resetMetrics = () => {
  register.resetMetrics();
};

/**
 * Start metrics server
 */
export const startMetricsServer = () => {
  const metricsApp = express();
  const metricsPort = parseInt(process.env.METRICS_PORT || '9091', 10);
  
  metricsApp.get('/metrics', async (req, res) => {
    try {
      res.set('Content-Type', register.contentType);
      res.end(await register.metrics());
    } catch (error) {
      logger.error('Error serving metrics:', error);
      res.status(500).end();
    }
  });
  
  metricsApp.get('/metrics/json', async (req, res) => {
    try {
      res.json(await register.getMetricsAsJSON());
    } catch (error) {
      logger.error('Error serving JSON metrics:', error);
      res.status(500).json({ error: 'Failed to get metrics' });
    }
  });
  
  metricsApp.get('/metrics/health', (req, res) => {
    res.json({
      status: 'healthy',
      metricsPort,
      timestamp: new Date().toISOString()
    });
  });
  
  metricsApp.listen(metricsPort, () => {
    logger.info(`📊 Metrics server listening on port ${metricsPort}`);
  });
  
  return metricsApp;
};

export default {
  metricsMiddleware,
  trackDbQuery,
  trackCacheOperation,
  trackOrder,
  trackRevenue,
  updateUserCount,
  updateDrugInventory,
  updateExpiringDrugs,
  updateVerificationStatus,
  trackPaymentProcessing,
  trackBlockchainOperation,
  trackAIPrediction,
  trackError,
  updateQueueSize,
  updateWorkerPoolSize,
  trackRateLimitHit,
  updateSessionCount,
  trackApiKeyUsage,
  getMetrics,
  getMetricsJSON,
  resetMetrics,
  startMetricsServer
};