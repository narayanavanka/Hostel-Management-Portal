const Room = require('../models/Room');
const User = require('../models/User'); 

const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    res.status(200).json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const allocateRoom = async (req, res) => {
  try {
    const { roomId, studentId } = req.body; // frontend now sends the Roll Number

    // 1. VERIFY STUDENT EXISTS
    const student = await User.findOne({ studentId: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Error: Student ID not found in the database!' });
    }

    // 2. FIND THE ROOM
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    // 3. CHECK CAPACITY
    if (room.occupants.length >= room.capacity) {
      return res.status(400).json({ message: 'This room is already at maximum capacity.' });
    }

    // 4. FORMAT AND ASSIGN
    const occupantString = `${student.name} (${student.studentId})`;

    if (room.occupants.includes(occupantString)) {
      return res.status(400).json({ message: 'Student is already assigned to this room.' });
    }

    room.occupants.push(occupantString);
    await room.save();

    res.status(200).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteRoom = async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove a specific student from a room
const removeStudentFromRoom = async (req, res) => {
  try {
    const { id } = req.params; 
    const { occupant } = req.body; 

    console.log(`➡️ Attempting to remove: "${occupant}" from Room ID: ${id}`);

    const room = await Room.findById(id);
    if (!room) {
      console.log("❌ ERROR: Room not found in DB.");
      return res.status(404).json({ message: 'Room not found' });
    }

    // Filter out the student
    const originalLength = room.occupants.length;
    room.occupants = room.occupants.filter(student => student !== occupant);
    
    if (room.occupants.length === originalLength) {
      console.log("⚠️ WARNING: Student name didn't match anything in the array!");
    }

    await room.save();
    console.log("✅ Successfully removed student!");

    res.status(200).json({ message: 'Student removed successfully', room });
  } catch (error) {
    console.log("❌ SERVER ERROR:", error.message);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getRooms, createRoom, allocateRoom, deleteRoom, removeStudentFromRoom };