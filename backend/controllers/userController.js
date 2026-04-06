const User = require('../models/User');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');

// Get all users who have the role of 'student'
const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password'); // Exclude passwords
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Cascading Delete: Removes student, unassigns room, and deletes complaints
const deleteStudent = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const userName = user.name;

    // 1. Delete the user account
    await User.findByIdAndDelete(req.params.id);

    // 2. Pull the user's name out of any room they were assigned to
    await Room.updateMany(
      { occupants: userName },
      { $pull: { occupants: userName } }
    );

    // 3. Delete all complaints submitted by this user
    await Complaint.deleteMany({ studentId: userName });

    res.status(200).json({ message: 'Student and all associated data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStudents, deleteStudent };