const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true, default: 2 },
  occupants: [{ type: String }], // Array to hold Student IDs
  status: { type: String, enum: ['Available', 'Full', 'Maintenance'], default: 'Available' }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);