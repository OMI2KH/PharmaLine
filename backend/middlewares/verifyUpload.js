const { pool } = require('../config/db');

async function verifyUserDocuments(userId, role, db) {
  const result = await db.query('SELECT * FROM documents WHERE user_id=$1', [userId]);
  const docs = result.rows;

  if (role === 'supplier') {
    const hasLicense = docs.find(d => d.type === 'efda_license');
    const hasTIN = docs.find(d => d.type === 'tin');
    return !!(hasLicense && hasTIN);
  }

  if (role === 'pharmacy') {
    const hasPharmacyLicense = docs.find(d => d.type === 'pharmacy_license');
    const hasPharmacistID = docs.find(d => d.type === 'pharmacist_id');
    return !!(hasPharmacyLicense && hasPharmacistID);
  }

  return false;
}

module.exports = { verifyUserDocuments };