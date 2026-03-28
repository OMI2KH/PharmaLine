const { pool } = require('../src/config/db');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');

async function seed() {
  try {
    const hashedPassword = await bcrypt.hash('password123', 10);
    await pool.query('DELETE FROM orders; DELETE FROM products; DELETE FROM documents; DELETE FROM subscriptions; DELETE FROM order_fees; DELETE FROM provenance; DELETE FROM rewards; DELETE FROM users;');
    const admin = await pool.query(
      'INSERT INTO users (email, password, role, verified) VALUES ($1, $2, $3, $4) RETURNING id',
      ['admin@pharmaline.com', hashedPassword, 'admin', true]
    );
    const supplier = await pool.query(
      'INSERT INTO users (email, password, role, verified, subscription_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      ['supplier@pharmaline.com', hashedPassword, 'supplier', true, null]
    );
    const pharmacy = await pool.query(
      'INSERT INTO users (email, password, role, verified, subscription_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      ['pharmacy@pharmaline.com', hashedPassword, 'pharmacy', true, null]
    );

    await pool.query(
      'INSERT INTO subscriptions (user_id, tier, status, end_date) VALUES ($1, $2, $3, $4)',
      [pharmacy.rows[0].id, 'premium', 'active', new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)]
    );

    const qrCode = await QRCode.toDataURL('PharmaLine:123:Amoxicillin:2026-01-01');
    const product = await pool.query(
      'INSERT INTO products (user_id, name, batch_no, expiry, moq, price, qr_code) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
      [supplier.rows[0].id, 'Amoxicillin', '123', '2026-01-01', 100, 500.00, qrCode]
    );

    await pool.query(
      'INSERT INTO provenance (product_id, tx_hash, block_number) VALUES ($1, $2, $3)',
      [product.rows[0].id, '0x1234567890abcdef', 1000]
    );

    const order = await pool.query(
      'INSERT INTO orders (pharmacy_id, supplier_id, product_id, quantity, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [pharmacy.rows[0].id, supplier.rows[0].id, product.rows[0].id, 200, 'pending']
    );

    await pool.query(
      'INSERT INTO order_fees (order_id, fee_amount) VALUES ($1, $2)',
      [order.rows[0].id, 500.00]
    );

    await pool.query(
      'INSERT INTO rewards (user_id, action, points) VALUES ($1, $2, $3)',
      [pharmacy.rows[0].id, 'order_placed', 10]
    );

    console.log('Database seeded');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    await pool.end();
  }
}

seed();