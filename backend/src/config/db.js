/**
 * Database Configuration Module
 * PharmaLine B2B Pharmaceutical Marketplace
 * 
 * This module handles all database connections, configurations,
 * connection pooling, and database health monitoring.
 */

const { Sequelize } = require('sequelize');
const pg = require('pg');
const logger = require('./logger');
const redis = require('./redis');

// Custom PostgreSQL types parsing
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (value) => parseFloat(value));
pg.types.setTypeParser(pg.types.builtins.INT8, (value) => parseInt(value));
pg.types.setTypeParser(pg.types.builtins.INT4, (value) => parseInt(value));
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);
pg.types.setTypeParser(pg.types.builtins.TIMESTAMP, (value) => value);

/**
 * Database configuration based on environment
 */
const dbConfig = {
  development: {
    database: process.env.DB_NAME || 'pharmaline_dev',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    },
    pool: {
      max: parseInt(process.env.DB_POOL_MAX) || 20,
      min: parseInt(process.env.DB_POOL_MIN) || 5,
      acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 60000,
      idle: parseInt(process.env.DB_POOL_IDLE) || 10000,
      evict: parseInt(process.env.DB_POOL_EVICT) || 1000
    },
    logging: (msg) => logger.debug(msg),
    benchmark: true,
    define: {
      timestamps: true,
      underscored: true,
      underscoredAll: true,
      paranoid: true,
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci'
    },
    retry: {
      max: 3,
      match: [
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
        /TimeoutError/
      ],
      backoffBase: 1000,
      backoffExponent: 1.5
    }
  },

  test: {
    database: process.env.TEST_DB_NAME || 'pharmaline_test',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: false
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 5000
    },
    logging: false,
    benchmark: false
  },

  staging: {
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: parseInt(process.env.DB_POOL_MAX) || 50,
      min: parseInt(process.env.DB_POOL_MIN) || 10,
      acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 60000,
      idle: parseInt(process.env.DB_POOL_IDLE) || 10000,
      evict: parseInt(process.env.DB_POOL_EVICT) || 1000
    },
    logging: (msg) => logger.info(msg),
    benchmark: true
  },

  production: {
    database: process.env.DB_NAME,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      },
      keepAlive: true,
      connectTimeout: 60000
    },
    pool: {
      max: parseInt(process.env.DB_POOL_MAX) || 100,
      min: parseInt(process.env.DB_POOL_MIN) || 20,
      acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 60000,
      idle: parseInt(process.env.DB_POOL_IDLE) || 30000,
      evict: parseInt(process.env.DB_POOL_EVICT) || 15000
    },
    logging: (msg) => logger.info(msg),
    benchmark: true,
    retry: {
      max: 5,
      match: [
        /SequelizeConnectionError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeHostNotFoundError/,
        /SequelizeHostNotReachableError/,
        /SequelizeInvalidConnectionError/,
        /SequelizeConnectionTimedOutError/,
        /TimeoutError/
      ],
      backoffBase: 2000,
      backoffExponent: 2
    }
  }
};

/**
 * Get database configuration for current environment
 */
const getConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  return dbConfig[env] || dbConfig.development;
};

/**
 * Create Sequelize instance with configuration
 */
const sequelize = new Sequelize(getConfig());

/**
 * Database connection pool manager
 */
class DatabasePool {
  constructor() {
    this.pool = sequelize.connectionManager.pool;
    this.metrics = {
      totalConnections: 0,
      idleConnections: 0,
      activeConnections: 0,
      waitingClients: 0,
      maxConnections: getConfig().pool.max
    };
  }

  /**
   * Update pool metrics
   */
  updateMetrics() {
    if (this.pool) {
      this.metrics = {
        totalConnections: this.pool.totalCount,
        idleConnections: this.pool.idleCount,
        activeConnections: this.pool.totalCount - this.pool.idleCount,
        waitingClients: this.pool.waitingCount,
        maxConnections: getConfig().pool.max
      };
    }
    return this.metrics;
  }

  /**
   * Get pool status
   */
  getStatus() {
    return this.updateMetrics();
  }

  /**
   * Check if pool is healthy
   */
  isHealthy() {
    this.updateMetrics();
    return this.metrics.activeConnections < this.metrics.maxConnections * 0.8;
  }
}

const poolManager = new DatabasePool();

/**
 * Health check function
 */
const healthCheck = async () => {
  try {
    const start = Date.now();
    await sequelize.authenticate();
    const responseTime = Date.now() - start;

    const poolStatus = poolManager.getStatus();

    return {
      status: 'healthy',
      database: 'connected',
      responseTime: `${responseTime}ms`,
      pool: poolStatus,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Database health check failed:', error);
    return {
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Metrics collection
 */
const getMetrics = async () => {
  try {
    const [dbSize, tableStats, activeQueries] = await Promise.all([
      sequelize.query(`
        SELECT pg_database_size(current_database()) as size;
      `, { type: Sequelize.QueryTypes.SELECT }),
      
      sequelize.query(`
        SELECT 
          schemaname,
          tablename,
          n_live_tup as live_rows,
          n_dead_tup as dead_rows,
          last_vacuum,
          last_autovacuum,
          last_analyze,
          last_autoanalyze
        FROM pg_stat_user_tables
        ORDER BY n_live_tup DESC;
      `, { type: Sequelize.QueryTypes.SELECT }),
      
      sequelize.query(`
        SELECT 
          pid,
          usename,
          application_name,
          state,
          query,
          age(now(), query_start) as running_for
        FROM pg_stat_activity
        WHERE state = 'active'
        AND query NOT LIKE '%pg_stat_activity%';
      `, { type: Sequelize.QueryTypes.SELECT })
    ]);

    const poolStats = poolManager.getStatus();

    return {
      database: {
        size: formatBytes(parseInt(dbSize[0]?.size) || 0),
        tables: tableStats,
        activeQueries: activeQueries.map(q => ({
          pid: q.pid,
          user: q.usename,
          app: q.application_name,
          state: q.state,
          query: q.query?.substring(0, 200),
          runningFor: q.running_for
        }))
      },
      pool: poolStats,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Failed to get database metrics:', error);
    throw error;
  }
};

/**
 * Format bytes to human readable string
 */
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Database connection event handlers
 */
sequelize.afterConnect(() => {
  logger.info('Database connection established');
});

sequelize.afterDisconnect(() => {
  logger.warn('Database connection lost');
});

sequelize.beforeConnect((config) => {
  logger.debug('Connecting to database...', {
    host: config.host,
    database: config.database
  });
});

/**
 * Transaction management
 */
const transaction = {
  /**
   * Execute function within transaction
   */
  async execute(fn, options = {}) {
    const t = await sequelize.transaction(options);
    try {
      const result = await fn(t);
      await t.commit();
      return result;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  },

  /**
   * Execute function within transaction with retry
   */
  async executeWithRetry(fn, options = {}, retries = 3) {
    let lastError;
    for (let i = 0; i < retries; i++) {
      try {
        return await this.execute(fn, options);
      } catch (error) {
        lastError = error;
        if (!error.message.includes('deadlock') && !error.message.includes('serialization')) {
          throw error;
        }
        logger.warn(`Transaction failed (attempt ${i + 1}/${retries}), retrying...`, error);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 100));
      }
    }
    throw lastError;
  }
};

/**
 * Connection tester
 */
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ Database connection test successful');
    return true;
  } catch (error) {
    logger.error('❌ Database connection test failed:', error);
    return false;
  }
};

/**
 * Database initialization
 */
const initialize = async () => {
  try {
    logger.info('Initializing database...');
    
    // Test connection
    await testConnection();
    
    // Sync models (only in development)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('Database models synchronized');
    }
    
    // Warm up connection pool
    await sequelize.query('SELECT 1+1 as result');
    
    logger.info('✅ Database initialization complete');
    return true;
  } catch (error) {
    logger.error('❌ Database initialization failed:', error);
    throw error;
  }
};

/**
 * Backup database
 */
const backup = async (backupPath) => {
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);
  
  const config = getConfig();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${backupPath || '.'}/pharmaline-backup-${timestamp}.sql`;
  
  try {
    const cmd = `PGPASSWORD="${config.password}" pg_dump -h ${config.host} -p ${config.port} -U ${config.username} -d ${config.database} -F c -f ${filename}`;
    await execPromise(cmd);
    logger.info(`Database backup created: ${filename}`);
    return filename;
  } catch (error) {
    logger.error('Database backup failed:', error);
    throw error;
  }
};

/**
 * Restore database
 */
const restore = async (backupFile) => {
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);
  
  const config = getConfig();
  
  try {
    const cmd = `PGPASSWORD="${config.password}" pg_restore -h ${config.host} -p ${config.port} -U ${config.username} -d ${config.database} -c ${backupFile}`;
    await execPromise(cmd);
    logger.info(`Database restored from: ${backupFile}`);
    return true;
  } catch (error) {
    logger.error('Database restore failed:', error);
    throw error;
  }
};

/**
 * Query execution with caching
 */
const queryWithCache = async (query, options = {}, cacheTTL = 300) => {
  const cacheKey = `db:${JSON.stringify(query)}:${JSON.stringify(options)}`;
  
  try {
    // Try to get from cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      logger.debug('Cache hit for query');
      return JSON.parse(cached);
    }
    
    // Execute query
    const result = await sequelize.query(query, options);
    
    // Store in cache
    await redis.setex(cacheKey, cacheTTL, JSON.stringify(result));
    
    return result;
  } catch (error) {
    logger.error('Query with cache failed:', error);
    throw error;
  }
};

/**
 * Query performance monitoring
 */
const queryWithMetrics = async (query, options = {}) => {
  const start = Date.now();
  try {
    const result = await sequelize.query(query, options);
    const duration = Date.now() - start;
    
    logger.debug('Query executed', {
      duration: `${duration}ms`,
      query: query.substring(0, 200)
    });
    
    // Store slow queries for analysis
    if (duration > 1000) {
      logger.warn('Slow query detected', {
        duration: `${duration}ms`,
        query: query.substring(0, 500)
      });
    }
    
    return result;
  } catch (error) {
    logger.error('Query failed:', error);
    throw error;
  }
};

/**
 * Database statistics
 */
const getStatistics = async () => {
  const stats = {};
  
  try {
    // Table sizes
    stats.tableSizes = await sequelize.query(`
      SELECT
        schemaname as schema,
        tablename as table,
        pg_size_pretty(pg_total_relation_size(schemaname || '.' || tablename)) as total_size,
        pg_size_pretty(pg_relation_size(schemaname || '.' || tablename)) as table_size,
        pg_size_pretty(pg_total_relation_size(schemaname || '.' || tablename) - 
                       pg_relation_size(schemaname || '.' || tablename)) as index_size
      FROM pg_tables
      WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
      ORDER BY pg_total_relation_size(schemaname || '.' || tablename) DESC;
    `, { type: Sequelize.QueryTypes.SELECT });
    
    // Index usage
    stats.indexUsage = await sequelize.query(`
      SELECT
        schemaname,
        tablename,
        indexname,
        idx_scan as scans,
        idx_tup_read as tuples_read,
        idx_tup_fetch as tuples_fetched
      FROM pg_stat_user_indexes
      ORDER BY idx_scan DESC;
    `, { type: Sequelize.QueryTypes.SELECT });
    
    // Cache hit ratio
    stats.cacheHitRatio = await sequelize.query(`
      SELECT
        sum(heap_blks_read) as heap_read,
        sum(heap_blks_hit) as heap_hit,
        round(sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) * 100, 2) as ratio
      FROM pg_statio_user_tables;
    `, { type: Sequelize.QueryTypes.SELECT });
    
    // Connections
    stats.connections = await sequelize.query(`
      SELECT
        count(*) as total,
        count(*) FILTER (WHERE state = 'active') as active,
        count(*) FILTER (WHERE state = 'idle') as idle,
        count(*) FILTER (WHERE state = 'idle in transaction') as idle_in_transaction
      FROM pg_stat_activity
      WHERE datname = current_database();
    `, { type: Sequelize.QueryTypes.SELECT });
    
  } catch (error) {
    logger.error('Failed to get database statistics:', error);
  }
  
  return stats;
};

// Export all database utilities
module.exports = {
  sequelize,
  Sequelize,
  healthCheck,
  getMetrics,
  testConnection,
  initialize,
  transaction,
  backup,
  restore,
  queryWithCache,
  queryWithMetrics,
  getStatistics,
  poolManager,
  getConfig,
  dbConfig
};

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  logger.info('Closing database connections...');
  try {
    await sequelize.close();
    logger.info('Database connections closed');
    process.exit(0);
  } catch (error) {
    logger.error('Error closing database connections:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  logger.info('Closing database connections...');
  try {
    await sequelize.close();
    logger.info('Database connections closed');
    process.exit(0);
  } catch (error) {
    logger.error('Error closing database connections:', error);
    process.exit(1);
  }
});

// Export default instance
module.exports.default = sequelize;