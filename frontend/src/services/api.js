import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);

export const getComplaints = () => API.get('/complaints');
export const createComplaint = (data) => API.post('/complaints', data);
export const updateComplaintStatus = (id, status) => API.put(`/complaints/${id}/status`, { status });

export const getRooms = () => API.get('/rooms');
export const createRoom = (data) => API.post('/rooms', data);
export const allocateRoom = (data) => API.post('/rooms/allocate', data);

export const deleteComplaint = (id) => API.delete(`/complaints/${id}`);
export const deleteRoom = (id) => API.delete(`/rooms/${id}`);

export const getStudents = () => API.get('/users');
export const deleteStudent = (id) => API.delete(`/users/${id}`);

export const removeStudentFromRoom = (roomId, data) => API.put(`/rooms/${roomId}/remove`, data);

export default API;