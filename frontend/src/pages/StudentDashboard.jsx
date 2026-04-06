import React, { useState, useEffect } from 'react';
import { createComplaint, getComplaints, getRooms } from '../services/api';
import { Wrench, Zap, Droplets, Info, CheckCircle2, Home, AlertCircle, Clock, List } from 'lucide-react';

const StudentDashboard = ({ user }) => {
  const [formData, setFormData] = useState({ title: '', description: '', category: 'Plumbing' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [myComplaints, setMyComplaints] = useState([]);
  const [myRoom, setMyRoom] = useState(null);
  const [roommates, setRoommates] = useState([]);

  useEffect(() => {
    if (user) {
      fetchMyComplaints();
      fetchMyRoom();
    }
  }, [user]);

  const fetchMyComplaints = async () => {
    try {
      const { data } = await getComplaints();
      const userComplaints = data.filter(complaint => complaint.studentId === user.name);
      userComplaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setMyComplaints(userComplaints);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    }
  };

  const fetchMyRoom = async () => {
    try {
      const { data } = await getRooms();

      const expectedFormat = `${user.name} (${user.studentId})`;

      const assignedRoom = data.find(room =>
        room.occupants.includes(expectedFormat) ||
        room.occupants.some(occupant => occupant.includes(user.studentId))
      );

      setMyRoom(assignedRoom || null); 

      if (assignedRoom) {
        const otherStudents = assignedRoom.occupants.filter(
          occupant => !occupant.includes(user.studentId)
        );
        setRoommates(otherStudents);
      } else {
        setRoommates([]);
      }

    } catch (error) {
      console.error('Error fetching room:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createComplaint({ ...formData, studentId: user.name });
      alert('Complaint submitted successfully!');
      setFormData({ ...formData, title: '', description: '' });
      fetchMyComplaints();
    } catch (error) {
      console.error('Submission failed', error);
      alert('Failed to submit complaint');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pendingCount = myComplaints.filter(c => c.status !== 'Resolved').length;
  const resolvedCount = myComplaints.filter(c => c.status === 'Resolved').length;

  const getStatusBadge = (status) => {
    if (status === 'Resolved') return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><CheckCircle2 size={12} /> Resolved</span>;
    if (status === 'In Progress') return <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><Clock size={12} /> In Progress</span>;
    return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"><AlertCircle size={12} /> Pending</span>;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 mt-4 mb-12">

      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 mb-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">Welcome back, {user?.name}! 👋</h1>
          <p className="text-blue-100 text-lg max-w-xl">
            Here you can manage your hostel stay, report maintenance issues, and track your request updates.
          </p>
        </div>
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-10 blur-2xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        <div className="space-y-6 lg:col-span-1">

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
                <Home size={24} />
              </div>
              <div>
                <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wider">Current Room</h3>
                <p className="text-2xl font-bold text-gray-800">
                  {myRoom ? `Room ${myRoom.roomNumber}` : 'Not Allocated Yet'}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-50 mt-4">
              <span className="text-sm text-gray-500 block mb-1">Roommates:</span>
              {myRoom ? (
                <span className="font-medium text-gray-800">
                  {roommates.length > 0 ? roommates.join(', ') : <span className="text-gray-400 italic">No roommates yet</span>}
                </span>
              ) : (
                <span className="text-gray-400 italic text-sm">Please check with Admin</span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <AlertCircle className="text-orange-500" size={20} /> My Issue Stats
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock size={16} className="text-yellow-500" /> Active/Pending Issues
                </div>
                <span className="bg-yellow-100 text-yellow-800 font-bold px-3 py-1 rounded-full text-xs">{pendingCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <CheckCircle2 size={16} className="text-green-500" /> Resolved Issues
                </div>
                <span className="bg-green-100 text-green-800 font-bold px-3 py-1 rounded-full text-xs">{resolvedCount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100">
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Wrench className="text-blue-600" /> Report a New Issue
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Issue Title</label>
                  <input type="text" placeholder="Briefly describe the problem" required
                    className="w-full border border-gray-200 p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50 text-gray-800"
                    value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Category</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { name: 'Plumbing', icon: Droplets, color: 'text-blue-500' },
                      { name: 'Electrical', icon: Zap, color: 'text-yellow-500' },
                      { name: 'Cleaning', icon: Info, color: 'text-green-500' },
                      { name: 'Other', icon: AlertCircle, color: 'text-gray-500' }
                    ].map((cat) => (
                      <div key={cat.name} onClick={() => setFormData({ ...formData, category: cat.name })}
                        className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all duration-200
                          ${formData.category === cat.name ? 'border-blue-500 bg-blue-50' : 'border-gray-100 bg-white hover:border-blue-200'}`}>
                        <cat.icon className={cat.color} size={24} />
                        <span className={`text-sm font-medium ${formData.category === cat.name ? 'text-blue-700' : 'text-gray-600'}`}>{cat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Detailed Description</label>
                  <textarea placeholder="Provide details to help maintenance..." required
                    className="w-full border border-gray-200 p-3.5 rounded-xl min-h-[100px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all bg-gray-50 text-gray-800"
                    value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={isSubmitting}
                  className={`px-8 py-3.5 rounded-xl text-white font-bold shadow-md transition-all hover:-translate-y-1 
                    ${isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'}`}>
                  {isSubmitting ? 'Sending Request...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100">
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <List className="text-blue-600" /> My Complaint History
              </h2>
            </div>

            {myComplaints.length === 0 ? (
              <p className="text-gray-500 text-center py-6 italic">You haven't submitted any maintenance requests yet.</p>
            ) : (
              <div className="space-y-4">
                {myComplaints.map((complaint) => (
                  <div key={complaint._id} className="border border-gray-100 rounded-xl p-5 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                      <h4 className="font-bold text-gray-800">{complaint.title}</h4>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-1">{complaint.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{complaint.category}</span>
                        <span className="text-xs text-gray-400">{new Date(complaint.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {getStatusBadge(complaint.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;