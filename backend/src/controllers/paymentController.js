const Telebirr = require('@telebirrh5/core');
const webirr = require('cbebirr');
const { pool } = require('../config/db');
const logger = require('../utils/logger');

const telebirr = new Telebirr({
  appId: process.env.TELEBIRR_APP_ID,
  appKey: process.env.TELEBIRR_APP_SECRET,
  publicKey: process.env.TELEBIRR_PUBLIC_KEY, // Add to .env
  paymentUrl: process.env.TELEBIRR_PAYMENT_URL || 'https://api.telebirr.com/v1/pay', // Add to .env, use test URL for sandbox
});

const weBirrClient = new webirr.WeBirrClient(process.env.CBEBIRR_API_KEY, process.env.WEBIRR_IS_TEST === 'true');

async function initiateTelebirr(req, res) {
  const { amount, orderId } = req.body;
  const request = {
    appId: process.env.TELEBIRR_APP_ID,
    appKey: process.env.TELEBIRR_APP_SECRET,
    outTradeNo: orderId,
    nonce: Math.random().toString(36).substring(7),
    subject: 'PharmaLine Order',
    shortCode: process.env.TELEBIRR_SHORT_CODE, // Add to .env
    notifyUrl: `${process.env.BACKEND_URL}/api/v1/payments/telebirr/callback`,
    returnUrl: `${process.env.FRONTEND_URL}/payment/success`,
    receiveName: 'PharmaLine Inc',
    timeoutExpress: '30',
    totalAmount: amount.toString(),
    timestamp: Date.now().toString(),
  };

  try {
    const telebirrInstance = new Telebirr({
      request,
      paymentUrl: telebirr.paymentUrl,
      publicKey: telebirr.publicKey,
    });
    const paymentUrl = await telebirrInstance.generatePaymentUrl();
    // Save order as pending
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['pending_payment', orderId]);
    res.json({ paymentUrl });
  } catch (err) {
    logger.error('Telebirr initiation failed:', err);
    res.status(500).json({ error: 'Payment initiation failed' });
  }
}

async function telebirrCallback(req, res) {
  const { dataToDecrypt } = req.body; // Assume Telebirr sends encrypted data
  try {
    const decrypted = Telebirr.decryptResult({
      dataToDecrypt,
      publicKey: process.env.TELEBIRR_PUBLIC_KEY,
    });
    // Parse decrypted data, check if success
    if (decrypted.success) {
      const orderId = decrypted.outTradeNo;
      await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', orderId]);
      logger.info('Telebirr payment confirmed for order:', orderId);
    }
    res.json({ status: 'OK' });
  } catch (err) {
    logger.error('Telebirr callback failed:', err);
    res.status(500).json({ error: 'Callback processing failed' });
  }
}

async function initiateWeBirr(req, res) {
  const { amount, orderId } = req.body;
  const bill = {
    amount: amount.toString(),
    customerCode: req.user.id.toString(), // Or user email
    customerName: req.user.email,
    time: new Date().toISOString().slice(0, 16).replace('T', ' '),
    description: 'PharmaLine Order',
    billReference: orderId,
    merchantID: process.env.CBEBIRR_MERCHANT_ID,
  };

  try {
    const result = await cbeBirrClient.createBill(bill);
    if (result.error) {
      throw new Error(result.error);
    }
    const paymentCode = result.res;
    // Save order as pending
    await pool.query('UPDATE orders SET status = $1, payment_code = $2 WHERE id = $3', ['pending_payment', paymentCode, orderId]);
    res.json({ paymentCode, message: 'Share this payment code with the customer to pay via WeBirr app' });
  } catch (err) {
    logger.error('CBEBirr initiation failed:', err);
    res.status(500).json({ error: 'Payment initiation failed' });
  }
}

async function cbeBirrCallback(req, res) {
  // Assuming webhook sends paymentCode and status
  const { paymentCode, status } = req.body;
  try {
    if (status === 'paid') {
      const order = await pool.query('SELECT id FROM orders WHERE payment_code = $1', [paymentCode]);
      if (order.rows[0]) {
        await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['paid', order.rows[0].id]);
        logger.info('CBEBirr payment confirmed for paymentCode:', paymentCode);
      }
    }
    res.json({ status: 'OK' });
  } catch (err) {
    logger.error('CBEBirr callback failed:', err);
    res.status(500).json({ error: 'Callback processing failed' });
  }
}

async function confirmDelivery(req, res) {
  const { orderId } = req.body;
  // Assume pharmacy confirms delivery
  if (req.user.role !== 'pharmacy') return res.status(403).json({ error: 'Unauthorized' });
  try {
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['delivered', orderId]);
    // Release escrow: in real, transfer funds to supplier, here just update status
    logger.info('Delivery confirmed, escrow released for order:', orderId);
    res.json({ message: 'Delivery confirmed' });
  } catch (err) {
    res.status(500).json({ error: 'Confirmation failed' });
  }
}

module.exports = { initiateTelebirr, telebirrCallback, initiateWeBirr, cbeBirrCallback, confirmDelivery };