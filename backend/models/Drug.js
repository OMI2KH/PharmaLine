const { pool } = require('../config/db');
const QRCode = require('qrcode');
const { recordOnChain } = require('../utils/blockchain');

const createDrug = async (userId, name, batch_no, expiry, moq, price) => {
  const qrData = `PharmaLine:${batch_no}:${name}:${expiry}`;
  const qrCode = await QRCode.toDataURL(qrData);
  const result = await pool.query(
    'INSERT INTO products (user_id, name, batch_no, expiry, moq, price, qr_code) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
    [userId, name, batch_no, expiry, moq, price, qrCode]
  );
  const drug = result.rows[0];
  const txHash = await recordOnChain({ batch_no, name, expiry, supplier_id: userId });
  await pool.query('INSERT INTO provenance (product_id, tx_hash, block_number) VALUES ($1, $2, $3)', [drug.id, txHash, 1001]);
  return drug;
};

const searchDrugs = async (search) => {
  const query = search 
    ? 'SELECT p.*, u.email FROM products p JOIN users u ON p.user_id = u.id WHERE p.name ILIKE $1 AND u.verified = true'
    : 'SELECT p.*, u.email FROM products p JOIN users u ON p.user_id = u.id WHERE u.verified = true';
  const result = await pool.query(query, search ? [`%${search}%`] : []);
  return result.rows;
};

const getProvenance = async (batchNo) => {
  const result = await pool.query(
    'SELECT p.*, pr.tx_hash, pr.block_number FROM products p JOIN provenance pr ON p.id = pr.product_id WHERE p.batch_no = $1',
    [batchNo]
  );
  return result.rows[0];
};

module.exports = { createDrug, searchDrugs, getProvenance };