const express = require('express');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Complaint = require('../models/Complaint');
const { protect } = require('../middleware/authMiddleware');
const nodemailer = require('nodemailer');
const router = express.Router();

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });

// Admin registration
router.post('/register', async (req, res) => {
  const { name, phone, email, password } = req.body;
  if (await Admin.findOne({ email })) {
    return res.status(400).json({ message: 'Admin already exists' });
  }
  const admin = await Admin.create({ name, phone, email, password });
  res.json({ message: 'Admin registered successfully' });
});

// Admin login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email });
  if (admin && await admin.matchPassword(password)) {
    res.json({ token: generateToken(admin._id) });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Get complaints
router.get('/complaints', protect, async (req, res) => {
  const complaints = await Complaint.find();
  res.json(complaints);
});
// Public complaints list (no auth)
router.get('/public-complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find();
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch complaints' });
  }
});


// Approve complaint
router.put('/approve/:id', protect, async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Not found' });

  complaint.status = 'Approved';
  complaint.userId = `USER-${Date.now()}`;
  
  await complaint.save();

  // Send email notification
  let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });

  // await transporter.sendMail({
  //   from: process.env.EMAIL_USER,
  //   to: complaint.email,
  //   subject: 'Complaint Approved',
  //   text: `Your complaint is approved. Your User ID is ${complaint.userId}`
  // });

  res.json({ message: 'Complaint approved', complaint });
});
router.post('/api/admin/complaints/:id/reject', async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: "Complaint not found" });

    complaint.status = "Rejected";  // <-- set status to Rejected
    await complaint.save();

    res.json({ message: "Complaint rejected successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;
