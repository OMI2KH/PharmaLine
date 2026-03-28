/**
 * PharmaLine User Model
 * Manages all user-related data including authentication, verification, and profiles
 * @module models/User
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const logger = require('../config/logger');

const User = sequelize.define('User', {
  // Primary Key
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false,
    comment: 'Unique user identifier (UUID)'
  },

  // Basic Information
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Please provide a valid email address'
      },
      notEmpty: {
        msg: 'Email is required'
      },
      len: {
        args: [5, 255],
        msg: 'Email must be between 5 and 255 characters'
      }
    },
    comment: 'User email address (unique)',
    set(value) {
      this.setDataValue('email', value.toLowerCase().trim());
    }
  },

  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Password is required'
      },
      len: {
        args: [8, 100],
        msg: 'Password must be at least 8 characters'
      },
      isStrongPassword(value) {
        if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(value)) {
          throw new Error('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character');
        }
      }
    },
    comment: 'Hashed password with bcrypt'
  },

  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Phone number is required'
      },
      is: {
        args: /^\+251[0-9]{9}$/,
        msg: 'Phone number must be in Ethiopian format: +251912345678'
      }
    },
    comment: 'Ethiopian phone number with country code'
  },

  fullName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Full name is required'
      },
      len: {
        args: [2, 100],
        msg: 'Full name must be between 2 and 100 characters'
      },
      isFullName(value) {
        if (!/^[a-zA-Z\s'-]+$/.test(value)) {
          throw new Error('Full name can only contain letters, spaces, hyphens, and apostrophes');
        }
      }
    },
    comment: 'User full name'
  },

  username: {
    type: DataTypes.STRING(50),
    unique: true,
    validate: {
      len: {
        args: [3, 50],
        msg: 'Username must be between 3 and 50 characters'
      },
      isAlphanumericWithUnderscore(value) {
        if (!/^[a-zA-Z0-9_]+$/.test(value)) {
          throw new Error('Username can only contain letters, numbers, and underscores');
        }
      }
    },
    comment: 'Unique username for login (optional)'
  },

  // Role and Permissions
  role: {
    type: DataTypes.ENUM(
      'super_admin',
      'admin',
      'moderator',
      'supplier',
      'pharmacy',
      'pharmacy_owner',
      'pharmacy_staff',
      'courier',
      'courier_manager',
      'regulator',
      'auditor',
      'finance',
      'support',
      'api_client'
    ),
    allowNull: false,
    defaultValue: 'pharmacy',
    comment: 'User role for RBAC (Role-Based Access Control)'
  },

  permissions: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Additional permissions beyond role-based access',
    get() {
      const rawValue = this.getDataValue('permissions');
      return rawValue || [];
    }
  },

  // Verification Status
  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether email has been verified'
  },

  isPhoneVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether phone number has been verified'
  },

  isIdentityVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether identity documents have been verified'
  },

  isBusinessVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether business license has been verified'
  },

  verificationStatus: {
    type: DataTypes.ENUM(
      'pending',
      'in_review',
      'approved',
      'rejected',
      'needs_review',
      'suspended',
      'banned'
    ),
    defaultValue: 'pending',
    comment: 'Overall verification status'
  },

  verificationLevel: {
    type: DataTypes.ENUM('unverified', 'basic', 'advanced', 'premium', 'enterprise'),
    defaultValue: 'unverified',
    comment: 'Level of verification completed'
  },

  verificationNotes: {
    type: DataTypes.TEXT,
    comment: 'Notes from verification process (internal use)'
  },

  verifiedBy: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id'
    },
    comment: 'Admin who verified this user'
  },

  verifiedAt: {
    type: DataTypes.DATE,
    comment: 'When user was last verified'
  },

  // Documents and Files
  profileImage: {
    type: DataTypes.STRING(500),
    validate: {
      isUrl: {
        msg: 'Profile image must be a valid URL'
      }
    },
    comment: 'URL to profile image'
  },

  profileImageThumbnail: {
    type: DataTypes.STRING(500),
    comment: 'URL to thumbnail version of profile image'
  },

  licenseFiles: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of license file URLs and metadata',
    get() {
      const rawValue = this.getDataValue('licenseFiles');
      return rawValue || [];
    }
  },

  identityFiles: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of identity document URLs and metadata',
    get() {
      const rawValue = this.getDataValue('identityFiles');
      return rawValue || [];
    }
  },

  additionalDocuments: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of additional document URLs and metadata',
    get() {
      const rawValue = this.getDataValue('additionalDocuments');
      return rawValue || [];
    }
  },

  // Account Status
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Whether account is active'
  },

  isLocked: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether account is locked due to failed attempts'
  },

  lockReason: {
    type: DataTypes.TEXT,
    comment: 'Reason for account lock'
  },

  lockedUntil: {
    type: DataTypes.DATE,
    comment: 'When account lock expires'
  },

  deactivatedAt: {
    type: DataTypes.DATE,
    comment: 'When account was deactivated'
  },

  deactivatedReason: {
    type: DataTypes.TEXT,
    comment: 'Reason for deactivation'
  },

  reactivationRequested: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether reactivation has been requested'
  },

  // Subscription and Billing
  subscriptionTier: {
    type: DataTypes.ENUM('free', 'basic', 'professional', 'enterprise', 'custom'),
    defaultValue: 'free',
    comment: 'Subscription tier'
  },

  subscriptionStatus: {
    type: DataTypes.ENUM('active', 'inactive', 'past_due', 'canceled', 'trialing', 'expired'),
    defaultValue: 'inactive',
    comment: 'Subscription status'
  },

  subscriptionStartedAt: {
    type: DataTypes.DATE,
    comment: 'When subscription started'
  },

  subscriptionExpiresAt: {
    type: DataTypes.DATE,
    comment: 'When subscription expires'
  },

  subscriptionRenewalDate: {
    type: DataTypes.DATE,
    comment: 'Next renewal date'
  },

  stripeCustomerId: {
    type: DataTypes.STRING(100),
    comment: 'Stripe customer ID for payments'
  },

  subscriptionId: {
    type: DataTypes.STRING(100),
    comment: 'Stripe subscription ID'
  },

  paymentMethodId: {
    type: DataTypes.STRING(100),
    comment: 'Default payment method ID'
  },

  // Security
  lastLogin: {
    type: DataTypes.DATE,
    comment: 'Last successful login timestamp'
  },

  lastLoginIp: {
    type: DataTypes.STRING(45),
    comment: 'IP address of last login'
  },

  lastLoginUserAgent: {
    type: DataTypes.TEXT,
    comment: 'User agent of last login'
  },

  loginAttempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of failed login attempts'
  },

  lastFailedLogin: {
    type: DataTypes.DATE,
    comment: 'Timestamp of last failed login'
  },

  passwordChangedAt: {
    type: DataTypes.DATE,
    comment: 'When password was last changed'
  },

  passwordResetToken: {
    type: DataTypes.STRING(100),
    comment: 'Token for password reset',
    unique: true
  },

  passwordResetExpires: {
    type: DataTypes.DATE,
    comment: 'When password reset token expires'
  },

  emailVerificationToken: {
    type: DataTypes.STRING(100),
    comment: 'Token for email verification',
    unique: true
  },

  emailVerificationExpires: {
    type: DataTypes.DATE,
    comment: 'When email verification token expires'
  },

  phoneVerificationCode: {
    type: DataTypes.STRING(6),
    comment: 'SMS verification code'
  },

  phoneVerificationExpires: {
    type: DataTypes.DATE,
    comment: 'When phone verification code expires'
  },

  // Two-Factor Authentication
  twoFactorEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Whether 2FA is enabled'
  },

  twoFactorSecret: {
    type: DataTypes.STRING(100),
    comment: '2FA secret key (encrypted)'
  },

  twoFactorMethod: {
    type: DataTypes.ENUM('app', 'sms', 'email'),
    comment: 'Preferred 2FA method'
  },

  twoFactorBackupCodes: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of backup codes (hashed)',
    get() {
      const rawValue = this.getDataValue('twoFactorBackupCodes');
      return rawValue || [];
    }
  },

  // Session Management
  refreshTokens: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of active refresh tokens (hashed)',
    get() {
      const rawValue = this.getDataValue('refreshTokens');
      return rawValue || [];
    }
  },

  activeSessions: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of active session IDs',
    get() {
      const rawValue = this.getDataValue('activeSessions');
      return rawValue || [];
    }
  },

  // API Access
  apiKey: {
    type: DataTypes.STRING(100),
    unique: true,
    comment: 'API key for programmatic access',
    set(value) {
      this.setDataValue('apiKey', value ? crypto.createHash('sha256').update(value).digest('hex') : null);
    }
  },

  apiKeyLastUsed: {
    type: DataTypes.DATE,
    comment: 'When API key was last used'
  },

  apiQuota: {
    type: DataTypes.INTEGER,
    defaultValue: 1000,
    comment: 'Daily API request quota'
  },

  apiQuotaUsed: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'API requests used today'
  },

  apiQuotaResetAt: {
    type: DataTypes.DATE,
    comment: 'When quota resets'
  },

  // Preferences
  preferences: {
    type: DataTypes.JSONB,
    defaultValue: {
      language: 'en',
      currency: 'ETB',
      timezone: 'Africa/Addis_Ababa',
      notifications: {
        email: true,
        sms: true,
        push: true,
        inApp: true
      },
      theme: 'light',
      dateFormat: 'YYYY-MM-DD',
      timeFormat: '24h'
    },
    comment: 'User preferences',
    get() {
      const rawValue = this.getDataValue('preferences');
      return rawValue || {};
    }
  },

  notificationSettings: {
    type: DataTypes.JSONB,
    defaultValue: {
      orderUpdates: true,
      paymentUpdates: true,
      shipmentUpdates: true,
      promotionalEmails: false,
      securityAlerts: true,
      systemUpdates: true
    },
    comment: 'Notification preferences',
    get() {
      const rawValue = this.getDataValue('notificationSettings');
      return rawValue || {};
    }
  },

  // Location and Contact
  address: {
    type: DataTypes.JSONB,
    comment: 'Primary address',
    get() {
      const rawValue = this.getDataValue('address');
      return rawValue || {};
    }
  },

  addresses: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Array of saved addresses',
    get() {
      const rawValue = this.getDataValue('addresses');
      return rawValue || [];
    }
  },

  emergencyContact: {
    type: DataTypes.JSONB,
    comment: 'Emergency contact information',
    get() {
      const rawValue = this.getDataValue('emergencyContact');
      return rawValue || {};
    }
  },

  // Business Information
  businessName: {
    type: DataTypes.STRING(200),
    comment: 'Business/Company name (for business accounts)'
  },

  businessType: {
    type: DataTypes.ENUM(
      'sole_proprietorship',
      'partnership',
      'llc',
      'corporation',
      'non_profit',
      'government',
      'other'
    ),
    comment: 'Type of business entity'
  },

  businessRegistrationNumber: {
    type: DataTypes.STRING(100),
    comment: 'Business registration/license number'
  },

  taxId: {
    type: DataTypes.STRING(50),
    comment: 'Tax identification number'
  },

  vatNumber: {
    type: DataTypes.STRING(50),
    comment: 'VAT registration number'
  },

  businessSize: {
    type: DataTypes.ENUM('micro', 'small', 'medium', 'large', 'enterprise'),
    comment: 'Business size category'
  },

  yearEstablished: {
    type: DataTypes.INTEGER,
    validate: {
      min: {
        args: [1900],
        msg: 'Year must be 1900 or later'
      },
      max: {
        args: [new Date().getFullYear()],
        msg: 'Year cannot be in the future'
      }
    },
    comment: 'Year business was established'
  },

  // Statistics
  totalOrders: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Total number of orders placed/received'
  },

  totalSpent: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Total amount spent (for buyers)'
  },

  totalEarned: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Total amount earned (for sellers)'
  },

  averageRating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
    validate: {
      min: 0,
      max: 5
    },
    comment: 'Average user rating'
  },

  totalReviews: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Total number of reviews'
  },

  completedOrders: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of completed orders'
  },

  cancelledOrders: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of cancelled orders'
  },

  disputeCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Number of disputes involving this user'
  },

  // Trust and Safety
  trustScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    },
    comment: 'Trust score (0-100) based on activity'
  },

  flags: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Internal flags (e.g., suspicious activity)',
    get() {
      const rawValue = this.getDataValue('flags');
      return rawValue || [];
    }
  },

  reports: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Reports against this user',
    get() {
      const rawValue = this.getDataValue('reports');
      return rawValue || [];
    }
  },

  warnings: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Warnings issued to this user',
    get() {
      const rawValue = this.getDataValue('warnings');
      return rawValue || [];
    }
  },

  restrictions: {
    type: DataTypes.JSONB,
    defaultValue: [],
    comment: 'Current restrictions on account',
    get() {
      const rawValue = this.getDataValue('restrictions');
      return rawValue || [];
    }
  },

  // Metadata
  metadata: {
    type: DataTypes.JSONB,
    comment: 'Additional metadata for extensibility',
    defaultValue: {},
    get() {
      const rawValue = this.getDataValue('metadata');
      return rawValue || {};
    }
  },

  createdBy: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id'
    },
    comment: 'User who created this account'
  },

  updatedBy: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id'
    },
    comment: 'User who last updated this account'
  }
}, {
  // Model options
  timestamps: true,
  paranoid: true, // Soft delete
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['email'],
      name: 'users_email_unique'
    },
    {
      unique: true,
      fields: ['username'],
      name: 'users_username_unique',
      where: {
        username: {
          [DataTypes.Op.ne]: null
        }
      }
    },
    {
      unique: true,
      fields: ['phone'],
      name: 'users_phone_unique'
    },
    {
      unique: true,
      fields: ['api_key'],
      name: 'users_api_key_unique'
    },
    {
      fields: ['role'],
      name: 'users_role_index'
    },
    {
      fields: ['verification_status'],
      name: 'users_verification_status_index'
    },
    {
      fields: ['subscription_status'],
      name: 'users_subscription_status_index'
    },
    {
      fields: ['is_active'],
      name: 'users_is_active_index'
    },
    {
      fields: ['created_at'],
      name: 'users_created_at_index'
    },
    {
      fields: ['last_login'],
      name: 'users_last_login_index'
    },
    {
      using: 'gin',
      fields: ['permissions'],
      name: 'users_permissions_gin_index'
    },
    {
      using: 'gin',
      fields: ['metadata'],
      name: 'users_metadata_gin_index'
    }
  ],
  hooks: {
    beforeCreate: async (user) => {
      // Hash password
      if (user.password) {
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(user.password, salt);
      }

      // Set default username from email if not provided
      if (!user.username && user.email) {
        user.username = user.email.split('@')[0] + '_' + Math.random().toString(36).substring(7);
      }

      // Set verification timestamps
      user.passwordChangedAt = new Date();

      logger.debug(`Creating new user: ${user.email}`);
    },

    beforeUpdate: async (user) => {
      // Hash password if changed
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(user.password, salt);
        user.passwordChangedAt = new Date();
      }

      // Handle verification status changes
      if (user.changed('verificationStatus') && user.verificationStatus === 'approved') {
        user.verifiedAt = new Date();
      }

      // Log changes
      const changedFields = user.changed();
      if (changedFields && changedFields.length > 0) {
        logger.debug(`User ${user.id} updated fields: ${changedFields.join(', ')}`);
      }
    },

    afterCreate: (user) => {
      logger.info(`New user created: ${user.id} (${user.email})`);
    },

    afterUpdate: (user) => {
      logger.info(`User updated: ${user.id}`);
    },

    beforeDestroy: (user) => {
      logger.warn(`User deleted: ${user.id} (${user.email})`);
    }
  },

  // Scopes for different queries
  scopes: {
    active: {
      where: {
        isActive: true,
        isLocked: false
      }
    },
    verified: {
      where: {
        verificationStatus: 'approved'
      }
    },
    withPharmacy: () => ({
      include: [
        {
          model: sequelize.models.Pharmacy,
          as: 'pharmacy'
        }
      ]
    }),
    minimal: {
      attributes: ['id', 'fullName', 'email', 'role', 'profileImageThumbnail']
    },
    withoutSensitive: {
      attributes: { exclude: ['password', 'refreshTokens', 'twoFactorSecret', 'passwordResetToken', 'emailVerificationToken'] }
    }
  },

  // Validation messages
  validate: {
    bothPhoneAndEmail() {
      if (!this.email && !this.phone) {
        throw new Error('Either email or phone number must be provided');
      }
    },
    businessFieldsForBusiness() {
      if (this.role === 'supplier' || this.role === 'pharmacy_owner') {
        if (!this.businessName) {
          throw new Error('Business name is required for business accounts');
        }
        if (!this.businessRegistrationNumber) {
          throw new Error('Business registration number is required for business accounts');
        }
      }
    }
  }
});

// ==================== Instance Methods ====================

/**
 * Compare password for login
 * @param {string} candidatePassword - Plain text password to compare
 * @returns {Promise<boolean>} - Whether password matches
 */
User.prototype.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    logger.error('Error comparing passwords:', error);
    return false;
  }
};

/**
 * Generate JWT access token
 * @returns {string} - JWT token
 */
User.prototype.generateAccessToken = function() {
  const payload = {
    userId: this.id,
    email: this.email,
    role: this.role,
    permissions: this.permissions,
    verificationLevel: this.verificationLevel,
    subscriptionTier: this.subscriptionTier
  };

  const options = {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    issuer: 'pharmaline',
    audience: 'pharmaline-users',
    jwtid: crypto.randomBytes(16).toString('hex')
  };

  return jwt.sign(payload, process.env.JWT_SECRET, options);
};

/**
 * Generate refresh token
 * @returns {string} - Refresh token
 */
User.prototype.generateRefreshToken = function() {
  const payload = {
    userId: this.id,
    tokenType: 'refresh'
  };

  const options = {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    issuer: 'pharmaline',
    audience: 'pharmaline-users'
  };

  const token = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, options);
  
  // Store hashed token
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const refreshTokens = this.refreshTokens || [];
  refreshTokens.push({
    token: hashedToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    createdAt: new Date()
  });
  
  // Keep only last 5 refresh tokens
  if (refreshTokens.length > 5) {
    refreshTokens.shift();
  }
  
  this.refreshTokens = refreshTokens;
  
  return token;
};

/**
 * Verify refresh token
 * @param {string} token - Refresh token to verify
 * @returns {boolean} - Whether token is valid
 */
User.prototype.verifyRefreshToken = function(token) {
  try {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const refreshTokens = this.refreshTokens || [];
    
    const found = refreshTokens.find(t => 
      t.token === hashedToken && new Date(t.expiresAt) > new Date()
    );
    
    return !!found;
  } catch (error) {
    logger.error('Error verifying refresh token:', error);
    return false;
  }
};

/**
 * Remove refresh token (logout)
 * @param {string} token - Refresh token to remove
 */
User.prototype.removeRefreshToken = function(token) {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  this.refreshTokens = (this.refreshTokens || []).filter(t => t.token !== hashedToken);
};

/**
 * Generate email verification token
 * @returns {string} - Verification token
 */
User.prototype.generateEmailVerificationToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerificationToken = crypto.createHash('sha256').update(token).digest('hex');
  this.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  return token;
};

/**
 * Generate password reset token
 * @returns {string} - Reset token
 */
User.prototype.generatePasswordResetToken = function() {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
  this.passwordResetExpires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour
  return token;
};

/**
 * Generate phone verification code
 * @returns {string} - 6-digit code
 */
User.prototype.generatePhoneVerificationCode = function() {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  this.phoneVerificationCode = code;
  this.phoneVerificationExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  return code;
};

/**
 * Verify phone code
 * @param {string} code - Code to verify
 * @returns {boolean} - Whether code is valid
 */
User.prototype.verifyPhoneCode = function(code) {
  return this.phoneVerificationCode === code && 
         new Date(this.phoneVerificationExpires) > new Date();
};

/**
 * Generate 2FA backup codes
 * @param {number} count - Number of codes to generate
 * @returns {string[]} - Array of backup codes
 */
User.prototype.generateBackupCodes = function(count = 10) {
  const codes = [];
  const hashedCodes = [];
  
  for (let i = 0; i < count; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase();
    codes.push(code);
    hashedCodes.push(crypto.createHash('sha256').update(code).digest('hex'));
  }
  
  this.twoFactorBackupCodes = hashedCodes;
  return codes;
};

/**
 * Verify backup code
 * @param {string} code - Backup code to verify
 * @returns {boolean} - Whether code is valid (and consumes it)
 */
User.prototype.verifyBackupCode = function(code) {
  const hashedCode = crypto.createHash('sha256').update(code).digest('hex');
  const backupCodes = this.twoFactorBackupCodes || [];
  
  const index = backupCodes.indexOf(hashedCode);
  if (index > -1) {
    // Remove used code
    backupCodes.splice(index, 1);
    this.twoFactorBackupCodes = backupCodes;
    return true;
  }
  
  return false;
};

/**
 * Check if password needs to be changed
 * @param {number} days - Days after which password should be changed
 * @returns {boolean} - Whether password needs change
 */
User.prototype.passwordNeedsChange = function(days = 90) {
  if (!this.passwordChangedAt) return true;
  
  const daysSinceChange = Math.floor((Date.now() - this.passwordChangedAt) / (1000 * 60 * 60 * 24));
  return daysSinceChange >= days;
};

/**
 * Increment login attempts
 * @returns {Promise<void>}
 */
User.prototype.incrementLoginAttempts = async function() {
  this.loginAttempts += 1;
  this.lastFailedLogin = new Date();
  
  // Lock account after 5 failed attempts
  if (this.loginAttempts >= 5) {
    this.isLocked = true;
    this.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    this.lockReason = 'Too many failed login attempts';
    logger.warn(`Account locked for user ${this.id} due to too many failed attempts`);
  }
  
  await this.save();
};

/**
 * Reset login attempts on successful login
 * @param {string} ip - IP address
 * @param {string} userAgent - User agent
 * @returns {Promise<void>}
 */
User.prototype.resetLoginAttempts = async function(ip, userAgent) {
  this.loginAttempts = 0;
  this.isLocked = false;
  this.lockedUntil = null;
  this.lockReason = null;
  this.lastLogin = new Date();
  this.lastLoginIp = ip;
  this.lastLoginUserAgent = userAgent;
  await this.save();
};

/**
 * Check if account is locked
 * @returns {boolean} - Whether account is locked
 */
User.prototype.isAccountLocked = function() {
  if (!this.isLocked) return false;
  if (this.lockedUntil && new Date(this.lockedUntil) < new Date()) {
    this.isLocked = false;
    this.lockedUntil = null;
    this.lockReason = null;
    this.save().catch(err => logger.error('Error unlocking account:', err));
    return false;
  }
  return true;
};

/**
 * Get public profile (safe to share)
 * @returns {Object} - Public user data
 */
User.prototype.getPublicProfile = function() {
  return {
    id: this.id,
    fullName: this.fullName,
    username: this.username,
    role: this.role,
    profileImage: this.profileImageThumbnail || this.profileImage,
    businessName: this.businessName,
    averageRating: this.averageRating,
    totalReviews: this.totalReviews,
    totalOrders: this.totalOrders,
    verified: this.verificationStatus === 'approved',
    verificationLevel: this.verificationLevel,
    createdAt: this.createdAt,
    location: this.address ? {
      city: this.address.city,
      region: this.address.region
    } : null
  };
};

/**
 * Get full profile (for authenticated users)
 * @returns {Object} - Full user data (excluding sensitive)
 */
User.prototype.getFullProfile = function() {
  const publicProfile = this.getPublicProfile();
  return {
    ...publicProfile,
    email: this.email,
    phone: this.phone,
    emailVerified: this.isEmailVerified,
    phoneVerified: this.isPhoneVerified,
    identityVerified: this.isIdentityVerified,
    businessVerified: this.isBusinessVerified,
    verificationStatus: this.verificationStatus,
    subscriptionTier: this.subscriptionTier,
    subscriptionStatus: this.subscriptionStatus,
    preferences: this.preferences,
    notificationSettings: this.notificationSettings,
    address: this.address,
    addresses: this.addresses,
    businessDetails: this.businessName ? {
      businessType: this.businessType,
      registrationNumber: this.businessRegistrationNumber,
      taxId: this.taxId,
      vatNumber: this.vatNumber,
      yearEstablished: this.yearEstablished,
      businessSize: this.businessSize
    } : null,
    twoFactorEnabled: this.twoFactorEnabled,
    twoFactorMethod: this.twoFactorMethod,
    stats: {
      totalOrders: this.totalOrders,
      totalSpent: this.totalSpent,
      totalEarned: this.totalEarned,
      completedOrders: this.completedOrders,
      cancelledOrders: this.cancelledOrders,
      disputeCount: this.disputeCount
    },
    lastLogin: this.lastLogin
  };
};

/**
 * Check permission
 * @param {string} permission - Permission to check
 * @returns {boolean} - Whether user has permission
 */
User.prototype.hasPermission = function(permission) {
  // Super admin has all permissions
  if (this.role === 'super_admin') return true;
  
  // Check role-based permissions (simplified - you'd have a proper permission matrix)
  const rolePermissions = {
    admin: ['manage_users', 'manage_drugs', 'view_reports', 'manage_settings'],
    moderator: ['manage_users', 'moderate_content'],
    supplier: ['manage_inventory', 'manage_orders', 'manage_products'],
    pharmacy: ['place_orders', 'track_orders', 'manage_profile'],
    pharmacy_owner: ['manage_pharmacy', 'manage_staff', 'place_orders'],
    pharmacy_staff: ['place_orders', 'track_orders'],
    courier: ['view_deliveries', 'update_status'],
    courier_manager: ['manage_couriers', 'assign_deliveries'],
    regulator: ['view_reports', 'audit_trail'],
    auditor: ['view_reports', 'audit_trail'],
    finance: ['view_transactions', 'process_payments'],
    support: ['view_users', 'view_orders', 'update_tickets']
  };
  
  // Check if user's role has the permission
  if (rolePermissions[this.role]?.includes(permission)) {
    return true;
  }
  
  // Check individual permissions
  if (this.permissions && this.permissions.includes(permission)) {
    return true;
  }
  
  return false;
};

/**
 * Check role
 * @param {string|string[]} roles - Role(s) to check
 * @returns {boolean} - Whether user has role
 */
User.prototype.hasRole = function(roles) {
  const roleArray = Array.isArray(roles) ? roles : [roles];
  return roleArray.includes(this.role);
};

/**
 * Update user statistics
 * @param {Object} stats - Statistics to update
 * @returns {Promise<void>}
 */
User.prototype.updateStats = async function(stats) {
  if (stats.orderCompleted) {
    this.completedOrders += 1;
    this.totalOrders += 1;
  }
  
  if (stats.orderCancelled) {
    this.cancelledOrders += 1;
  }
  
  if (stats.amountSpent) {
    this.totalSpent = parseFloat(this.totalSpent) + parseFloat(stats.amountSpent);
  }
  
  if (stats.amountEarned) {
    this.totalEarned = parseFloat(this.totalEarned) + parseFloat(stats.amountEarned);
  }
  
  if (stats.rating) {
    // Recalculate average rating
    this.totalReviews += 1;
    this.averageRating = (parseFloat(this.averageRating) * (this.totalReviews - 1) + parseFloat(stats.rating)) / this.totalReviews;
  }
  
  await this.save();
};

/**
 * Add restriction
 * @param {Object} restriction - Restriction to add
 * @returns {Promise<void>}
 */
User.prototype.addRestriction = async function(restriction) {
  const restrictions = this.restrictions || [];
  restrictions.push({
    ...restriction,
    id: uuidv4(),
    createdAt: new Date()
  });
  this.restrictions = restrictions;
  await this.save();
};

/**
 * Remove restriction
 * @param {string} restrictionId - Restriction ID to remove
 * @returns {Promise<void>}
 */
User.prototype.removeRestriction = async function(restrictionId) {
  this.restrictions = (this.restrictions || []).filter(r => r.id !== restrictionId);
  await this.save();
};

/**
 * Check if user has active restriction
 * @param {string} type - Type of restriction
 * @returns {boolean} - Whether restriction exists
 */
User.prototype.hasRestriction = function(type) {
  const restrictions = this.restrictions || [];
  return restrictions.some(r => 
    r.type === type && 
    (!r.expiresAt || new Date(r.expiresAt) > new Date())
  );
};

/**
 * Update API quota usage
 * @returns {Promise<boolean>} - Whether quota is available
 */
User.prototype.useApiQuota = async function() {
  // Reset quota if needed
  if (this.apiQuotaResetAt && new Date(this.apiQuotaResetAt) < new Date()) {
    this.apiQuotaUsed = 0;
    this.apiQuotaResetAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }
  
  // Check if quota available
  if (this.apiQuotaUsed >= this.apiQuota) {
    return false;
  }
  
  // Use quota
  this.apiQuotaUsed += 1;
  this.apiKeyLastUsed = new Date();
  await this.save();
  return true;
};

// ==================== Static Methods ====================

/**
 * Find user by email or phone
 * @param {string} identifier - Email or phone
 * @returns {Promise<User>} - Found user
 */
User.findByLogin = async function(identifier) {
  const where = {};
  
  if (identifier.includes('@')) {
    where.email = identifier.toLowerCase();
  } else if (identifier.startsWith('+251')) {
    where.phone = identifier;
  } else {
    where.username = identifier;
  }
  
  return await this.findOne({ where });
};

/**
 * Find users by role
 * @param {string} role - Role to search for
 * @param {Object} options - Query options
 * @returns {Promise<User[]>} - Found users
 */
User.findByRole = async function(role, options = {}) {
  return await this.findAll({
    where: { role },
    ...options
  });
};

/**
 * Find pending verifications
 * @param {Object} options - Query options
 * @returns {Promise<User[]>} - Pending users
 */
User.findPendingVerifications = async function(options = {}) {
  return await this.findAll({
    where: {
      verificationStatus: 'pending',
      isActive: true
    },
    ...options
  });
};

/**
 * Get system statistics
 * @returns {Promise<Object>} - User statistics
 */
User.getStats = async function() {
  const stats = await this.findAll({
    attributes: [
      'role',
      [sequelize.fn('COUNT', sequelize.col('role')), 'count']
    ],
    group: 'role'
  });
  
  const totals = await this.findOne({
    attributes: [
      [sequelize.fn('COUNT', sequelize.col('id')), 'totalUsers'],
      [sequelize.fn('SUM', sequelize.literal('CASE WHEN is_active = true THEN 1 ELSE 0 END')), 'activeUsers'],
      [sequelize.fn('SUM', sequelize.literal('CASE WHEN verification_status = \'approved\' THEN 1 ELSE 0 END')), 'verifiedUsers'],
      [sequelize.fn('SUM', sequelize.literal('CASE WHEN is_locked = true THEN 1 ELSE 0 END')), 'lockedUsers'],
      [sequelize.fn('SUM', sequelize.literal('CASE WHEN DATE(created_at) = CURRENT_DATE THEN 1 ELSE 0 END')), 'joinedToday']
    ],
    raw: true
  });
  
  return {
    totals,
    byRole: stats.reduce((acc, curr) => {
      acc[curr.role] = parseInt(curr.dataValues.count);
      return acc;
    }, {})
  };
};

// ==================== Associations ====================

/**
 * Setup model associations
 * @param {Object} models - All models
 */
User.associate = function(models) {
  // User has one pharmacy (if pharmacy role)
  User.hasOne(models.Pharmacy, {
    foreignKey: 'userId',
    as: 'pharmacy',
    constraints: false
  });

  // User has many orders (as buyer)
  User.hasMany(models.Order, {
    foreignKey: 'buyerId',
    as: 'purchases'
  });

  // User has many orders (as seller)
  User.hasMany(models.Order, {
    foreignKey: 'sellerId',
    as: 'sales'
  });

  // User has many payments
  User.hasMany(models.Payment, {
    foreignKey: 'userId',
    as: 'payments'
  });

  // User has many notifications
  User.hasMany(models.Notification, {
    foreignKey: 'userId',
    as: 'notifications'
  });

  // User has many reviews (as reviewer)
  User.hasMany(models.Review, {
    foreignKey: 'reviewerId',
    as: 'reviewsGiven'
  });

  // User has many reviews (as reviewee)
  User.hasMany(models.Review, {
    foreignKey: 'revieweeId',
    as: 'reviewsReceived'
  });

  // User has many sessions
  User.hasMany(models.Session, {
    foreignKey: 'userId',
    as: 'sessions'
  });

  // User has many audit logs
  User.hasMany(models.AuditLog, {
    foreignKey: 'userId',
    as: 'auditLogs'
  });

  // User created by another user
  User.belongsTo(models.User, {
    foreignKey: 'createdBy',
    as: 'creator'
  });

  // User updated by another user
  User.belongsTo(models.User, {
    foreignKey: 'updatedBy',
    as: 'updater'
  });

  // User verified by another user
  User.belongsTo(models.User, {
    foreignKey: 'verifiedBy',
    as: 'verifier'
  });
};

// ==================== Export ====================

module.exports = User;