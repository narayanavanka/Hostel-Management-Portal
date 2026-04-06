const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  studentId: { type: String, required: true }, // Simplified for this example
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['Plumbing', 'Electrical', 'Cleaning', 'Other'], required: true },
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);