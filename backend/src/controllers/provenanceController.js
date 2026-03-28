const { pool } = require('../config/db');
const { getChainData } = require('../utils/blockchain');

const getProvenance = async (req, res) => {
  const { batch_no } = req.params;
  try {
    const product = await pool.query('SELECT * FROM products WHERE batch_no = $1', [batch_no]);
    if (!product.rows[0]) return res.status(404).json({ error: 'Product not found' });

    const provenance = await pool.query('SELECT * FROM provenance WHERE product_id = $1', [product.rows[0].id]);
    const chainData = await getChainData(provenance.rows[0].tx_hash);
    res.json({ product: product.rows[0], provenance: chainData });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch provenance' });
  }
};

module.exports = { getProvenance };