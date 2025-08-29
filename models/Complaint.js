const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: false },
  phone: {
    type: String,
    required: true,
    validate: {
      validator: function (v) {
        // Accept 9 to 15 digits (local or international format)
        return /^\+?\d{9,15}$/.test(v);
      },
      message: props => `${props.value} is not a valid phone number!`
    }
  },
  description: { type: String, required: true },
  audioPath: { type: String, default: null },
  videoPath: { type: String, default: null },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }, // Added 'Rejected'
  userId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Complaint', ComplaintSchema);