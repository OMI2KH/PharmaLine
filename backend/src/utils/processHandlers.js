/**
 * Process Handlers for Graceful Shutdown
 * Version: 2.0.0
 * 
 * This module handles:
 * - Graceful server shutdown
 * - Cleanup of resources (DB connections, Redis, etc.)
 * - Signal handling (SIGTERM, SIGINT)
 * - Process monitoring
 */

import logger from '../config/logger.js';

/**
 * Gracefully shut down the server and cleanup resources
 */
export const gracefulShutdown = async (server, sequelize, redis) => {
  logger.info('🛑 Starting graceful shutdown...');
  
  const shutdownTimeout = parseInt(process.env.SHUTDOWN_TIMEOUT || '30000', 10);
  const shutdownTimer = setTimeout(() => {
    logger.error('❌ Forced shutdown due to timeout');
    process.exit(1);
  }, shutdownTimeout);

  try {
    // Close HTTP server
    if (server) {
      logger.info('Closing HTTP server...');
      await new Promise((resolve) => {
        server.close(resolve);
      });
      logger.info('✅ HTTP server closed');
    }

    // Close Socket.IO connections
    const io = server?.io;
    if (io) {
      logger.info('Closing Socket.IO connections...');
      await io.close();
      logger.info('✅ Socket.IO closed');
    }

    // Close database connections
    if (sequelize) {
      logger.info('Closing database connections...');
      await sequelize.close();
      logger.info('✅ Database connections closed');
    }

    // Close Redis connections
    if (redis) {
      logger.info('Closing Redis connections...');
      await redis.quit();
      logger.info('✅ Redis connections closed');
    }

    // Clear any intervals
    const intervals = process._getActiveHandles().filter(handle => 
      handle.constructor && handle.constructor.name === 'Timeout'
    );
    
    intervals.forEach(interval => {
      clearInterval(interval);
    });

    logger.info('✅ Graceful shutdown completed');
    clearTimeout(shutdownTimer);
    process.exit(0);
    
  } catch (error) {
    logger.error('❌ Error during graceful shutdown:', error);
    clearTimeout(shutdownTimer);
    process.exit(1);
  }
};

/**
 * Setup process signal handlers
 */
export const setupProcessHandlers = (server, options = {}) => {
  const {
    timeout = 30000,
    cleanup = null
  } = options;

  // Handle SIGTERM
  process.on('SIGTERM', async () => {
    logger.info('📡 Received SIGTERM signal');
    
    if (cleanup) {
      await cleanup();
    } else {
      await gracefulShutdown(server);
    }
  });

  // Handle SIGINT (Ctrl+C)
  process.on('SIGINT', async () => {
    logger.info('📡 Received SIGINT signal');
    
    if (cleanup) {
      await cleanup();
    } else {
      await gracefulShutdown(server);
    }
  });

  // Handle SIGHUP
  process.on('SIGHUP', async () => {
    logger.info('📡 Received SIGHUP signal');
    
    if (cleanup) {
      await cleanup();
    } else {
      await gracefulShutdown(server);
    }
  });

  // Handle SIGUSR2 (used by nodemon)
  process.on('SIGUSR2', async () => {
    logger.info('📡 Received SIGUSR2 signal');
    
    if (cleanup) {
      await cleanup();
    } else {
      await gracefulShutdown(server);
    }
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    logger.error('💥 Uncaught Exception:', error);
    logger.error('Stack:', error.stack);
    
    // Attempt graceful shutdown
    if (cleanup) {
      cleanup().then(() => process.exit(1));
    } else {
      gracefulShutdown(server).then(() => process.exit(1));
    }
  });

  // Handle unhandled rejections
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('💥 Unhandled Rejection at:', promise);
    logger.error('💥 Reason:', reason);
    
    // Attempt graceful shutdown
    if (cleanup) {
      cleanup().then(() => process.exit(1));
    } else {
      gracefulShutdown(server).then(() => process.exit(1));
    }
  });

  // Monitor memory usage
  setInterval(() => {
    const mem = process.memoryUsage();
    const heapUsedMB = Math.round(mem.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(mem.heapTotal / 1024 / 1024);
    const rssMB = Math.round(mem.rss / 1024 / 1024);

    // Log if memory usage is high
    if (heapUsedMB > 500) {
      logger.warn(`High memory usage: ${heapUsedMB}/${heapTotalMB} MB (RSS: ${rssMB} MB)`);
    }

    // Check for memory leak
    if (global.lastHeapUsed && heapUsedMB > global.lastHeapUsed * 1.5) {
      logger.error(`Potential memory leak detected: ${global.lastHeapUsed}MB -> ${heapUsedMB}MB`);
    }
    
    global.lastHeapUsed = heapUsedMB;
  }, 60000); // Check every minute

  // Monitor event loop lag
  let lastCheck = Date.now();
  setInterval(() => {
    const now = Date.now();
    const lag = now - lastCheck - 1000; // Subtract expected interval
    
    if (lag > 100) {
      logger.warn(`Event loop lag detected: ${lag}ms`);
    }
    
    lastCheck = now;
  }, 1000);
};

/**
 * Monitor process resources
 */
export const monitorResources = () => {
  return {
    pid: process.pid,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    version: process.version,
    platform: process.platform,
    arch: process.arch,
    argv: process.argv,
    execPath: process.execPath,
    cwd: process.cwd(),
    env: {
      NODE_ENV: process.env.NODE_ENV,
      PORT: process.env.PORT
    },
    resourceUsage: process.resourceUsage()
  };
};

/**
 * Get process health status
 */
export const getProcessHealth = () => {
  const mem = process.memoryUsage();
  const heapUsedMB = Math.round(mem.heapUsed / 1024 / 1024);
  const heapTotalMB = Math.round(mem.heapTotal / 1024 / 1024);
  const rssMB = Math.round(mem.rss / 1024 / 1024);
  
  return {
    status: heapUsedMB > 500 ? 'warning' : 'healthy',
    pid: process.pid,
    uptime: process.uptime(),
    memory: {
      rss: `${rssMB} MB`,
      heapTotal: `${heapTotalMB} MB`,
      heapUsed: `${heapUsedMB} MB`,
      external: `${Math.round(mem.external / 1024 / 1024)} MB`
    },
    cpu: process.cpuUsage(),
    eventLoopLag: process._getActiveHandles ? process._getActiveHandles().length : 0,
    activeHandles: process._getActiveHandles ? process._getActiveHandles().length : 0,
    activeRequests: process._getActiveRequests ? process._getActiveRequests().length : 0
  };
};

export default {
  gracefulShutdown,
  setupProcessHandlers,
  monitorResources,
  getProcessHealth
};