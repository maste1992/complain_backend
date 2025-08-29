const express = require('express');
const Complaint = require('../models/Complaint');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Submit complaint with audio/video
router.post('/', upload.fields([{ name: 'audio' }, { name: 'video' }]), async (req, res) => {
  try {
    const { name, email, phone, description } = req.body;

    const audioPath = req.files['audio'] ? `/uploads/${req.files['audio'][0].filename}` : null;
    const videoPath = req.files['video'] ? `/uploads/${req.files['video'][0].filename}` : null;

    const complaint = await Complaint.create({
      name,
      email,
      phone,
      description,
      audioPath,
      videoPath
    });

    res.json({ message: 'Complaint submitted', complaint });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting complaint', error: error.message });
  }
});


module.exports = router;
