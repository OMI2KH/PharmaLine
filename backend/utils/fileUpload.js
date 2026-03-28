const multer = require('multer');
const { bucket } = require('../config/firebase');

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const uploadToFirebase = async (req, res, next) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'No files uploaded' });

  const promises = req.files.map(async (file) => {
    const fileName = `documents/${Date.now()}_${file.originalname}`;
    const fileUpload = bucket.file(fileName);
    await fileUpload.save(file.buffer, { contentType: file.mimetype });
    await fileUpload.makePublic();
    return `https://storage.googleapis.com/${bucket.name}/${fileName}`;
  });

  try {
    req.fileUrls = await Promise.all(promises);
    next();
  } catch (err) {
    res.status(500).json({ error: 'Upload failed', details: err.message });
  }
};

module.exports = { upload, uploadToFirebase };