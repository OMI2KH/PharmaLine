const Joi = require('joi');
const { pool } = require('../config/db');
const Telebirr = require('@telebirrh5/core');
const logger = require('../utils/email');

const telebirr = new Telebirr({
  appId: process.env.TELEBIRR_APP_ID,
  appKey: process.env.TELEBIRR_APP_SECRET,
  publicKey: process.env.TELEBIRR_PUBLIC_KEY,
  paymentUrl: process.env.TELEBIRR_PAYMENT_URL,
});

const subscriptionSchema = Joi.object({
  tier: Joi.string().valid('free', 'premium', 'enterprise').required(),
});

const subscribe = async (req, res) => {
  const { error } = subscriptionSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { tier } = req.body;
  const amount = tier === 'premium' ? 1200 : tier === 'enterprise' ? 6000 : 0; // ETB, $10=1200 ETB, $50=6000 ETB
  const userId = req.user.id;

  try {
    // Insert or update subscription
    const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const result = await pool.query(
      'INSERT INTO subscriptions (user_id, tier, status, end_date) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id) DO UPDATE SET tier = $2, status = $3, end_date = $4 RETURNING id',
      [userId, tier, 'pending', endDate]
    );
    const subscriptionId = result.rows[0].id;

    // Update user with subscription_id
    await pool.query('UPDATE users SET subscription_id = $1 WHERE id = $2', [subscriptionId, userId]);

    if (tier === 'free') {
      await pool.query('UPDATE subscriptions SET status = $1 WHERE id = $2', ['active', subscriptionId]);
      return res.json({ message: 'Subscribed to free tier' });
    }

    // Initiate payment
    const request = {
      appId: process.env.TELEBIRR_APP_ID,
      appKey: process.env.TELEBIRR_APP_SECRET,
      outTradeNo: `SUB_${subscriptionId}`,
      nonce: Math.random().toString(36).substring(7),
      subject: `PharmaLine ${tier} Subscription`,
      shortCode: process.env.TELEBIRR_SHORT_CODE,
      notifyUrl: `${process.env.BACKEND_URL}/api/v1/subscriptions/callback`,
      returnUrl: `${process.env.FRONTEND_URL}/subscription/success`,
      receiveName: 'PharmaLine Inc',
      timeoutExpress: '30',
      totalAmount: amount.toString(),
      timestamp: Date.now().toString(),
    };

    const telebirrInstance = new Telebirr({ request, paymentUrl: telebirr.paymentUrl, publicKey: telebirr.publicKey });
    const paymentUrl = await telebirrInstance.generatePaymentUrl();
    res.json({ paymentUrl, subscriptionId });
  } catch (err) {
    logger.error('Subscription failed:', err);
    res.status(500).json({ error: 'Subscription failed' });
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subscriptions WHERE user_id = $1', [req.user.id]);
    res.json(result.rows[0] || { tier: 'free', status: 'active' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subscription status' });
  }
};

const subscriptionCallback = async (req, res) => {
  const { dataToDecrypt } = req.body;
  try {
    const decrypted = Telebirr.decryptResult({ dataToDecrypt, publicKey: process.env.TELEBIRR_PUBLIC_KEY });
    if (decrypted.success) {
      const subscriptionId = decrypted.outTradeNo.split('_')[1];
      await pool.query('UPDATE subscriptions SET status = $1 WHERE id = $2', ['active', subscriptionId]);
      logger.info('Subscription confirmed for ID:', subscriptionId);
    }
    res.json({ status: 'OK' });
  } catch (err) {
    logger.error('Subscription callback failed:', err);
    res.status(500).json({ error: 'Callback processing failed' });
  }
};

module.exports = { subscribe, getSubscriptionStatus, subscriptionCallback };