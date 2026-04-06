const express = require('express');
const router = express.Router();
const { getRooms, createRoom, allocateRoom, deleteRoom, removeStudentFromRoom } = require('../controllers/roomController');

router.route('/').get(getRooms).post(createRoom);
router.route('/allocate').post(allocateRoom);
router.delete('/:id', deleteRoom);
router.put('/:id/remove', removeStudentFromRoom);

module.exports = router;