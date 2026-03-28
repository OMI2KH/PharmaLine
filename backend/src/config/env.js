/**
 * Environment Configuration Module
 * PharmaLine B2B Pharmaceutical Marketplace
 * 
 * This module handles all environment variable validation, loading, and 
 * provides a centralized configuration object with sensible defaults.
 */

const path = require('path');
const fs = require('fs');

// Load environment variables from .env file
const dotenv = require('dotenv');
const result = dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (result.error) {
  console.warn('⚠️  .env file not found. Using process environment variables.');
}

/**
 * Environment validator - ensures required variables are present
 * and have correct formats
 */
class EnvValidator {
  constructor(env) {
    this.env = env;
    this.errors = [];
    this.warnings = [];
  }

  /**
   * Validate string value
   */
  string(key, required = false, options = {}) {
    const value = this.env[key];
    
    if (!value || value.trim() === '') {
      if (required) {
        this.errors.push(`❌ Required environment variable ${key} is missing or empty`);
      }
      return options.default || '';
    }
    
    if (options.minLength && value.length < options.minLength) {
      this.errors.push(`❌ ${key} must be at least ${options.minLength} characters long`);
    }
    
    if (options.maxLength && value.length > options.maxLength) {
      this.errors.push(`❌ ${key} must be at most ${options.maxLength} characters long`);
    }
    
    if (options.pattern && !options.pattern.test(value)) {
      this.errors.push(`❌ ${key} has invalid format`);
    }
    
    return value;
  }

  /**
   * Validate number value
   */
  number(key, required = false, options = {}) {
    const value = this.env[key];
    
    if (!value || value.trim() === '') {
      if (required) {
        this.errors.push(`❌ Required environment variable ${key} is missing or empty`);
      }
      return options.default || 0;
    }
    
    const num = Number(value);
    if (isNaN(num)) {
      this.errors.push(`❌ ${key} must be a valid number`);
      return options.default || 0;
    }
    
    if (options.min !== undefined && num < options.min) {
      this.errors.push(`❌ ${key} must be at least ${options.min}`);
    }
    
    if (options.max !== undefined && num > options.max) {
      this.errors.push(`❌ ${key} must be at most ${options.max}`);
    }
    
    return num;
  }

  /**
   * Validate boolean value
   */
  boolean(key, required = false, options = {}) {
    const value = this.env[key];
    
    if (!value || value.trim() === '') {
      if (required) {
        this.errors.push(`❌ Required environment variable ${key} is missing or empty`);
      }
      return options.default || false;
    }
    
    return value.toLowerCase() === 'true' || value === '1';
  }

  /**
   * Validate URL
   */
  url(key, required = false, options = {}) {
    const value = this.env[key];
    
    if (!value || value.trim() === '') {
      if (required) {
        this.errors.push(`❌ Required environment variable ${key} is missing or empty`);
      }
      return options.default || '';
    }
    
    try {
      const url = new URL(value);
      if (options.protocols && !options.protocols.includes(url.protocol)) {
        this.errors.push(`❌ ${key} must use one of these protocols: ${options.protocols.join(', ')}`);
      }
      return value;
    } catch (error) {
      this.errors.push(`❌ ${key} must be a valid URL`);
      return options.default || '';
    }
  }

  /**
   * Validate email
   */
  email(key, required = false, options = {}) {
    const value = this.env[key];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!value || value.trim() === '') {
      if (required) {
        this.errors.push(`❌ Required environment variable ${key} is missing or empty`);
      }
      return options.default || '';
    }
    
    if (!emailRegex.test(value)) {
      this.errors.push(`❌ ${key} must be a valid email address`);
    }
    
    return value;
  }

  /**
   * Validate JWT secret
   */
  jwtSecret(key, required = false) {
    const value = this.env[key];
    
    if (!value || value.trim() === '') {
      if (required) {
        this.errors.push(`❌ Required environment variable ${key} is missing or empty`);
      }
      return '';
    }
    
    if (value.length < 32) {
      this.warnings.push(`⚠️  ${key} should be at least 32 characters long for security`);
    }
    
    return value;
  }

  /**
   * Validate database URL or components
   */
  database(required = false) {
    // Check if DATABASE_URL is provided
    const dbUrl = this.env.DATABASE_URL;
    
    if (dbUrl) {
      try {
        const url = new URL(dbUrl);
        return {
          url: dbUrl,
          host: url.hostname,
          port: parseInt(url.port) || 5432,
          database: url.pathname.replace('/', ''),
          username: url.username,
          password: url.password,
          dialect: url.protocol.replace(':', '')
        };
      } catch (error) {
        this.errors.push('❌ DATABASE_URL is invalid');
      }
    } else {
      // Validate individual components
      const host = this.string('DB_HOST', required);
      const port = this.number('DB_PORT', false, { default: 5432 });
      const database = this.string('DB_NAME', required);
      const username = this.string('DB_USER', required);
      const password = this.string('DB_PASSWORD', required);
      
      return {
        host,
        port,
        database,
        username,
        password,
        dialect: 'postgres'
      };
    }
  }

  /**
   * Validate Redis URL or components
   */
  redis(required = false) {
    const redisUrl = this.env.REDIS_URL;
    
    if (redisUrl) {
      try {
        const url = new URL(redisUrl);
        return {
          url: redisUrl,
          host: url.hostname,
          port: parseInt(url.port) || 6379,
          password: url.password
        };
      } catch (error) {
        this.errors.push('❌ REDIS_URL is invalid');
      }
    } else {
      const host = this.string('REDIS_HOST', false, { default: 'localhost' });
      const port = this.number('REDIS_PORT', false, { default: 6379 });
      const password = this.string('REDIS_PASSWORD', false);
      
      return {
        host,
        port,
        password
      };
    }
  }

  /**
   * Get validation results
   */
  getResults() {
    return {
      errors: this.errors,
      warnings: this.warnings,
      hasErrors: this.errors.length > 0,
      hasWarnings: this.warnings.length > 0
    };
  }
}

/**
 * Main configuration class that loads and validates all environment variables
 */
class Config {
  constructor() {
    this.env = process.env;
    this.validator = new EnvValidator(this.env);
    this.load();
  }

  /**
   * Load and validate all configuration values
   */
  load() {
    // Application Configuration
    this.app = {
      env: this.validator.string('NODE_ENV', true, { 
        default: 'development',
        pattern: /^(development|staging|production|test)$/ 
      }),
      name: this.validator.string('APP_NAME', false, { default: 'PharmaLine' }),
      version: require('../../package.json').version,
      port: this.validator.number('PORT', false, { default: 5000, min: 1, max: 65535 }),
      host: this.validator.string('HOST', false, { default: '0.0.0.0' }),
      apiPrefix: this.validator.string('API_PREFIX', false, { default: '/api/v1' }),
      corsOrigin: this.validator.string('CORS_ORIGIN', false, { default: '*' }),
      trustProxy: this.validator.boolean('TRUST_PROXY', false, { default: false }),
      
      // URLs
      frontendUrl: this.validator.url('FRONTEND_URL', true, { 
        protocols: ['http:', 'https:'] 
      }),
      backendUrl: this.validator.url('BACKEND_URL', true, { 
        protocols: ['http:', 'https:'] 
      }),
      mobileAppUrl: this.validator.string('MOBILE_APP_URL', false),
      
      // Security
      jwtSecret: this.validator.jwtSecret('JWT_SECRET', true),
      jwtExpiresIn: this.validator.string('JWT_EXPIRES_IN', false, { default: '7d' }),
      refreshTokenSecret: this.validator.jwtSecret('REFRESH_TOKEN_SECRET', true),
      refreshTokenExpiresIn: this.validator.string('REFRESH_TOKEN_EXPIRES_IN', false, { default: '30d' }),
      
      // Rate Limiting
      rateLimit: {
        windowMs: this.validator.number('RATE_LIMIT_WINDOW_MS', false, { default: 900000 }),
        max: this.validator.number('RATE_LIMIT_MAX', false, { default: 100 })
      },
      
      // Security Headers
      helmetEnabled: this.validator.boolean('HELMET_ENABLED', false, { default: true }),
      csrfEnabled: this.validator.boolean('CSRF_ENABLED', false, { default: true }),
      contentSecurityPolicy: this.validator.boolean('CONTENT_SECURITY_POLICY', false, { default: true })
    };

    // Database Configuration
    this.db = this.validator.database(true);
    
    // Redis Configuration
    this.redis = this.validator.redis(true);
    
    // Firebase Configuration
    this.firebase = {
      projectId: this.validator.string('FIREBASE_PROJECT_ID', true),
      privateKeyId: this.validator.string('FIREBASE_PRIVATE_KEY_ID', true),
      privateKey: this.validator.string('FIREBASE_PRIVATE_KEY', true).replace(/\\n/g, '\n'),
      clientEmail: this.validator.email('FIREBASE_CLIENT_EMAIL', true),
      clientId: this.validator.string('FIREBASE_CLIENT_ID', true),
      clientCertUrl: this.validator.url('FIREBASE_CLIENT_CERT_URL', true),
      storageBucket: this.validator.string('FIREBASE_STORAGE_BUCKET', true)
    };

    // Payment Gateway Configuration
    this.payment = {
      // Telebirr
      telebirr: {
        appId: this.validator.string('TELEBIRR_APP_ID', true),
        appSecret: this.validator.string('TELEBIRR_APP_SECRET', true),
        publicKey: this.validator.string('TELEBIRR_PUBLIC_KEY', true),
        apiUrl: this.validator.url('TELEBIRR_API_URL', true),
        callbackUrl: this.validator.url('PAYMENT_CALLBACK_URL', true)
      },
      
      // WeBirr
      webirr: {
        merchantId: this.validator.string('WEBIRR_MERCHANT_ID', true),
        secret: this.validator.string('WEBIRR_SECRET', true),
        apiUrl: this.validator.url('WEBIRR_API_URL', true)
      }
    };

    // Email Configuration
    this.email = {
      host: this.validator.string('SMTP_HOST', true),
      port: this.validator.number('SMTP_PORT', true, { min: 1, max: 65535 }),
      secure: this.validator.boolean('SMTP_SECURE', false, { default: false }),
      user: this.validator.email('SMTP_USER', true),
      password: this.validator.string('SMTP_PASSWORD', true),
      from: this.validator.email('EMAIL_FROM', true),
      fromName: this.validator.string('EMAIL_FROM_NAME', false, { default: 'PharmaLine' })
    };

    // SMS Configuration
    this.sms = {
      provider: this.validator.string('SMS_PROVIDER', false, { default: 'twilio' }),
      accountSid: this.validator.string('TWILIO_ACCOUNT_SID', false),
      authToken: this.validator.string('TWILIO_AUTH_TOKEN', false),
      phoneNumber: this.validator.string('TWILIO_PHONE_NUMBER', false)
    };

    // EFDA API Configuration
    this.efda = {
      apiKey: this.validator.string('EFDA_API_KEY', true),
      apiUrl: this.validator.url('EFDA_API_URL', true),
      verifyEndpoint: this.validator.string('EFDA_VERIFY_ENDPOINT', false, { default: '/verify' }),
      checkInterval: this.validator.number('EFDA_CHECK_INTERVAL', false, { default: 86400000 })
    };

    // Logistics Providers
    this.logistics = {
      ethiopost: {
        apiKey: this.validator.string('ETHIOPOST_API_KEY', false),
        apiUrl: this.validator.url('ETHIOPOST_API_URL', false)
      },
      dhl: {
        apiKey: this.validator.string('DHL_API_KEY', false),
        apiUrl: this.validator.url('DHL_API_URL', false)
      },
      fedex: {
        apiKey: this.validator.string('FEDEX_API_KEY', false),
        apiUrl: this.validator.url('FEDEX_API_URL', false)
      }
    };

    // Kafka Configuration (Event Streaming)
    this.kafka = {
      brokers: this.validator.string('KAFKA_BROKERS', false, { default: 'localhost:9092' })
        .split(',').map(b => b.trim()),
      clientId: this.validator.string('KAFKA_CLIENT_ID', false, { default: 'pharmaline-backend' }),
      groupId: this.validator.string('KAFKA_GROUP_ID', false, { default: 'pharmaline-group' }),
      topics: this.validator.string('KAFKA_TOPICS', false, { default: 'orders,payments,notifications,analytics' })
        .split(',').map(t => t.trim())
    };

    // Blockchain Configuration (Hyperledger Fabric)
    this.blockchain = {
      networkConfig: this.validator.string('BLOCKCHAIN_NETWORK_CONFIG', false),
      channel: this.validator.string('BLOCKCHAIN_CHANNEL', false, { default: 'pharmaline-channel' }),
      chaincode: this.validator.string('BLOCKCHAIN_CHAINCODE', false, { default: 'provenance' }),
      org: this.validator.string('BLOCKCHAIN_ORG', false, { default: 'PharmaLineOrg' }),
      user: this.validator.string('BLOCKCHAIN_USER', false, { default: 'admin' })
    };

    // AI/ML Services Configuration
    this.ai = {
      apiKey: this.validator.string('AI_API_KEY', false),
      modelEndpoint: this.validator.url('AI_MODEL_ENDPOINT', false),
      recommendationModel: this.validator.string('RECOMMENDATION_MODEL', false),
      pricePredictionModel: this.validator.string('PRICE_PREDICTION_MODEL', false)
    };

    // Monitoring & Logging
    this.monitoring = {
      prometheusUrl: this.validator.url('PROMETHEUS_URL', false),
      grafanaUrl: this.validator.url('GRAFANA_URL', false),
      healthCheckPath: this.validator.string('HEALTH_CHECK_PATH', false, { default: '/health' }),
      metricsPath: this.validator.string('METRICS_PATH', false, { default: '/metrics' }),
      healthCheckInterval: this.validator.number('HEALTH_CHECK_INTERVAL', false, { default: 30000 })
    };

    // Logging Configuration
    this.logging = {
      level: this.validator.string('LOG_LEVEL', false, { 
        default: 'info',
        pattern: /^(error|warn|info|debug|trace)$/ 
      }),
      file: this.validator.string('LOG_FILE', false, { default: 'logs/app.log' }),
      sentryDsn: this.validator.string('SENTRY_DSN', false),
      newRelicKey: this.validator.string('NEW_RELIC_LICENSE_KEY', false)
    };

    // File Upload Configuration
    this.upload = {
      maxFileSize: this.validator.number('MAX_FILE_SIZE', false, { default: 10485760 }), // 10MB
      allowedFileTypes: this.validator.string('ALLOWED_FILE_TYPES', false, { 
        default: 'image/jpeg,image/png,image/webp,application/pdf' 
      }).split(',').map(t => t.trim()),
      uploadDir: this.validator.string('UPLOAD_DIR', false, { default: './uploads' })
    };

    // Cache Configuration
    this.cache = {
      ttl: this.validator.number('CACHE_TTL', false, { default: 3600 }),
      enabled: this.validator.boolean('CACHE_ENABLED', false, { default: true })
    };

    // Session Configuration
    this.session = {
      secret: this.validator.string('SESSION_SECRET', true),
      maxAge: this.validator.number('SESSION_MAX_AGE', false, { default: 86400000 }) // 24 hours
    };

    // Check for validation errors
    this.validation = this.validator.getResults();
    
    // Log warnings if any
    if (this.validation.warnings.length > 0) {
      this.validation.warnings.forEach(warning => console.warn(warning));
    }
    
    // Throw if errors exist
    if (this.validation.errors.length > 0) {
      this.validation.errors.forEach(error => console.error(error));
      throw new Error('❌ Environment configuration validation failed. Please check your .env file.');
    }
  }

  /**
   * Check if running in development mode
   */
  get isDevelopment() {
    return this.app.env === 'development';
  }

  /**
   * Check if running in production mode
   */
  get isProduction() {
    return this.app.env === 'production';
  }

  /**
   * Check if running in test mode
   */
  get isTest() {
    return this.app.env === 'test';
  }

  /**
   * Check if running in staging mode
   */
  get isStaging() {
    return this.app.env === 'staging';
  }

  /**
   * Get configuration for a specific environment
   */
  getForEnv(env) {
    if (env === this.app.env) {
      return this;
    }
    
    // Create a temporary config for the requested environment
    const oldEnv = this.app.env;
    process.env.NODE_ENV = env;
    const tempConfig = new Config();
    process.env.NODE_ENV = oldEnv;
    
    return tempConfig;
  }

  /**
   * Validate specific configuration sections
   */
  validateSection(section) {
    const validators = {
      payment: () => {
        // Validate payment configuration
        const required = ['telebirr', 'webirr'];
        const missing = required.filter(r => !this.payment[r]);
        if (missing.length > 0) {
          throw new Error(`Missing payment configuration: ${missing.join(', ')}`);
        }
      },
      email: () => {
        // Test email configuration by trying to connect
        // This would require nodemailer
      },
      database: () => {
        // Test database connection
        // This would require sequelize
      }
    };
    
    if (validators[section]) {
      return validators[section]();
    }
  }

  /**
   * Get database connection string
   */
  getDatabaseUrl() {
    if (this.db.url) {
      return this.db.url;
    }
    
    return `postgresql://${this.db.username}:${this.db.password}@${this.db.host}:${this.db.port}/${this.db.database}`;
  }

  /**
   * Get Redis connection string
   */
  getRedisUrl() {
    if (this.redis.url) {
      return this.redis.url;
    }
    
    const auth = this.redis.password ? `:${this.redis.password}@` : '';
    return `redis://${auth}${this.redis.host}:${this.redis.port}`;
  }

  /**
   * Get Firebase service account configuration
   */
  getFirebaseConfig() {
    return {
      type: 'service_account',
      project_id: this.firebase.projectId,
      private_key_id: this.firebase.privateKeyId,
      private_key: this.firebase.privateKey,
      client_email: this.firebase.clientEmail,
      client_id: this.firebase.clientId,
      auth_uri: 'https://accounts.google.com/o/oauth2/auth',
      token_uri: 'https://oauth2.googleapis.com/token',
      auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
      client_x509_cert_url: this.firebase.clientCertUrl
    };
  }

  /**
   * Get public configuration (safe for frontend)
   */
  getPublicConfig() {
    return {
      appName: this.app.name,
      appVersion: this.app.version,
      environment: this.app.env,
      apiUrl: this.app.backendUrl,
      frontendUrl: this.app.frontendUrl,
      firebaseProjectId: this.firebase.projectId,
      firebaseStorageBucket: this.firebase.storageBucket,
      telebirrEnabled: true,
      webirrEnabled: true,
      maxFileSize: this.upload.maxFileSize,
      allowedFileTypes: this.upload.allowedFileTypes,
      cacheEnabled: this.cache.enabled,
      features: {
        blockchain: this.blockchain.networkConfig ? true : false,
        aiRecommendations: this.ai.apiKey ? true : false,
        logistics: Object.values(this.logistics).some(l => l.apiKey)
      }
    };
  }

  /**
   * Get configuration as JSON object
   */
  toJSON() {
    return {
      app: this.app,
      db: this.db,
      redis: this.redis,
      firebase: this.firebase,
      payment: this.payment,
      email: this.email,
      sms: this.sms,
      efda: this.efda,
      logistics: this.logistics,
      kafka: this.kafka,
      blockchain: this.blockchain,
      ai: this.ai,
      monitoring: this.monitoring,
      logging: this.logging,
      upload: this.upload,
      cache: this.cache,
      session: this.session,
      environment: this.app.env,
      isDevelopment: this.isDevelopment,
      isProduction: this.isProduction,
      isTest: this.isTest
    };
  }
}

// Create and export singleton instance
const config = new Config();

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM signal. Cleaning up...');
  // Perform cleanup if needed
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT signal. Cleaning up...');
  // Perform cleanup if needed
  process.exit(0);
});

// Export validation results
config.validation = config.validator.getResults();

module.exports = config;

// Export validator for testing
module.exports.EnvValidator = EnvValidator;

// Export helper function to reload config
module.exports.reload = () => {
  // Clear require cache
  delete require.cache[require.resolve(__filename)];
  
  // Reload dotenv
  dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });
  
  // Return new config
  return new Config();
};

/**
 * Usage Examples:
 * 
 * const config = require('./config/env');
 * 
 * // Access configuration
 * console.log(config.app.port);
 * console.log(config.db.host);
 * console.log(config.getDatabaseUrl());
 * 
 * // Check environment
 * if (config.isProduction) {
 *   // Production-specific logic
 * }
 * 
 * // Get public config for frontend
 * const publicConfig = config.getPublicConfig();
 * 
 * // Validate specific section
 * try {
 *   config.validateSection('payment');
 * } catch (error) {
 *   console.error('Payment configuration invalid:', error.message);
 * }
 * 
 * // Reload configuration (useful for testing)
 * const newConfig = require('./config/env').reload();
 */