const { updateVerification } = require('../models/Pharmacy');
const { verifyUserDocuments } = require('../middleware/verifyUpload');
const { pool } = require('../config/db');
const { verifyLicense } = require('../utils/efdaApi');

const approvePharmacy = async (req, res) => {
  const { id } = req.params;
  const isVerified = await verifyUserDocuments(id, 'pharmacy', pool);

  if (!isVerified) return res.status(400).json({ error: 'Missing required documents' });

  try {
    const pharmacy = await updateVerification(id, true);
    if (!pharmacy) return res.status(404).json({ error: 'Pharmacy not found' });
    res.json({ message: 'Pharmacy verified successfully', pharmacy });
  } catch (err) {
    res.status(500).json({ error: 'Approval failed' });
  }
};

const autoVerify = async (req, res) => {
  const { licenseNo } = req.body;
  try {
    const isValid = await verifyLicense(licenseNo);
    if (isValid) {
      await updateVerification(req.user.id, true);
      res.json({ message: 'Auto-verified successfully' });
    } else {
      res.status(400).json({ error: 'Invalid license number' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Auto-verification failed' });
  }
};

module.exports = { approvePharmacy, autoVerify };