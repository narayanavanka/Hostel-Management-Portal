const express = require('express');
const router = express.Router();
const { getComplaints, createComplaint, updateComplaintStatus, deleteComplaint } = require('../controllers/complaintController');

router.route('/').get(getComplaints).post(createComplaint);
router.route('/:id/status').put(updateComplaintStatus);
router.delete('/:id', deleteComplaint);

module.exports = router;