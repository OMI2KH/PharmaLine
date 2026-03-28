const Joi = require('joi');
const { createDrug, searchDrugs } = require('../models/Drug');
const { recordOnChain } = require('../utils/blockchain');

const drugSchema = Joi.object({
  name: Joi.string().required(),
  batch_no: Joi.string().required(),
  expiry: Joi.date().required(),
  moq: Joi.number().integer().min(1).required(),
  price: Joi.number().min(0).required(),
});

const addDrug = async (req, res) => {
  const { error } = drugSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  if (!req.user.verified) return res.status(403).json({ error: 'Must be verified' });
  if (req.user.tier === 'free' && (await pool.query('SELECT COUNT(*) FROM products WHERE user_id = $1', [req.user.id])).rows[0].count >= 10) {
    return res.status(403).json({ error: 'Free tier limited to 10 products' });
  }

  const { name, batch_no, expiry, moq, price } = req.body;
  try {
    const drug = await createDrug(req.user.id, name, batch_no, expiry, moq, price);
    const txHash = await recordOnChain(drug);
    await pool.query('INSERT INTO provenance (product_id, tx_hash, block_number) VALUES ($1, $2, $3)', [drug.id, txHash, 1000]);
    res.status(201).json(drug);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add drug' });
  }
};

const getDrugs = async (req, res) => {
  const { search } = req.query;
  if (req.user.tier === 'free' && (await pool.query('SELECT COUNT(*) FROM orders WHERE pharmacy_id = $1', [req.user.id])).rows[0].count >= 5) {
    return res.status(403).json({ error: 'Free tier limited to 5 orders per month' });
  }
  try {
    const drugs = await searchDrugs(search);
    res.json(drugs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch drugs' });
  }
};

module.exports = { addDrug, getDrugs };