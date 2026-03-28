const { pool } = require('../config/db');
const axios = require('axios');

const updateVerification = async (userId, verified) => {
  const result = await pool.query(
    'UPDATE users SET verified = $1 WHERE id = $2 AND role = $3 RETURNING *',
    [verified, userId, 'pharmacy']
  );
  return result.rows[0];
};

const autoVerifyLicense = async (licenseNo) => {
  try {
    const response = await axios.post(process.env.EFDA_API_URL, { licenseNo }, {
      headers: { Authorization: `Bearer ${process.env.EFDA_API_KEY}` },
    });
    return response.data.valid; // Assume EFDA API returns { valid: true/false }
  } catch (err) {
    console.error('EFDA API error:', err);
    return false;
  }
};

module.exports = { updateVerification, autoVerifyLicense };