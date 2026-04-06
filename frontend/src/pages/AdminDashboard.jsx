import React, { useState, useEffect } from 'react';
import { getComplaints, updateComplaintStatus, deleteComplaint } from '../services/api';
import { CheckCircle, Clock, AlertCircle, Wrench, Search, Building, Users, Trash2 } from 'lucide-react';
import RoomManagement from './RoomManagement';
import StudentManagement from './StudentManagement';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('complaints'); // Toggles between Complaints and Rooms
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data } = await getComplaints();
      data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setComplaints(data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateComplaintStatus(id, newStatus);
      setComplaints(complaints.map(c => c._id === id ? { ...c, status: newStatus } : c));
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status.');
    }
  };

  const handleDeleteComplaint = async (id) => {
    if (window.confirm("Are you sure you want to permanently delete this request?")) {
      try {
        await deleteComplaint(id);
        setComplaints(complaints.filter(c => c._id !== id));
      } catch (error) {
        console.error('Error deleting complaint:', error);
        alert('Failed to delete complaint.');
      }
    }
  };

  // Calculate Statistics
  const pendingCount = complaints.filter(c => c.status === 'Pending').length;
  const progressCount = complaints.filter(c => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter(c => c.status === 'Resolved').length;

  // Filter Logic
  const filteredComplaints = complaints.filter(complaint => {
    const matchesSearch =
      (complaint.studentId?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (complaint.title?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || complaint.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    if (status === 'Resolved') return <span className="flex items-center gap-1 w-max bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold"><CheckCircle size={14} /> Resolved</span>;
    if (status === 'In Progress') return <span className="flex items-center gap-1 w-max bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold"><Clock size={14} /> In Progress</span>;
    return <span className="flex items-center gap-1 w-max bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-bold"><AlertCircle size={14} /> Pending</span>;
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 mt-4 mb-12">

      {/* 1. ADMIN HEADER BANNER */}
      <div className="bg-gradient-to-r from-gray-800 to-slate-900 rounded-3xl p-8 mb-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold mb-2 flex items-center gap-3">
              <Wrench className="text-blue-400" size={36} /> Admin Command Center
            </h1>
            <p className="text-gray-300 text-lg">Manage hostel infrastructure and student requests.</p>
          </div>

          {/* NEW: Quick Stat Cards */}
          <div className="flex gap-4">
            <div className="bg-white/10 p-4 rounded-xl border border-white/20 text-center min-w-[100px]">
              <div className="text-3xl font-bold text-red-400">{pendingCount}</div>
              <div className="text-xs text-gray-300 uppercase tracking-wider mt-1">Pending</div>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/20 text-center min-w-[100px]">
              <div className="text-3xl font-bold text-yellow-400">{progressCount}</div>
              <div className="text-xs text-gray-300 uppercase tracking-wider mt-1">Active</div>
            </div>
            <div className="bg-white/10 p-4 rounded-xl border border-white/20 text-center min-w-[100px]">
              <div className="text-3xl font-bold text-green-400">{resolvedCount}</div>
              <div className="text-xs text-gray-300 uppercase tracking-wider mt-1">Resolved</div>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-5 blur-2xl"></div>
      </div>

      {/* 2. MAIN NAVIGATION TABS */}
      <div className="flex gap-4 mb-8">
        <button onClick={() => setActiveTab('complaints')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-sm
            ${activeTab === 'complaints' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
          <AlertCircle size={20} /> Maintenance Requests
        </button>
        <button onClick={() => setActiveTab('rooms')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-sm
            ${activeTab === 'rooms' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
          <Building size={20} /> Room Management
        </button>
        <button onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-sm
         ${activeTab === 'students' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>
          <Users size={20} /> Manage Students
        </button>
      </div>

      {/* 3. DYNAMIC CONTENT RENDERING */}
      {activeTab === 'rooms' ? (
        <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 overflow-hidden">
          <RoomManagement />
        </div>
      ) : activeTab === 'students' ? (
        <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 overflow-hidden">
          <StudentManagement />
        </div>
      ) : (
        /* COMPLAINTS VIEW */
        <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 overflow-hidden">

          {/* Search & Filter Bar */}
          <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Search by student name or issue..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <select className="w-full sm:w-48 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 p-2.5 outline-none cursor-pointer"
              value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending Only</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {/* Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white text-gray-500 text-xs uppercase tracking-wider border-b border-gray-100">
                  <th className="p-5 font-bold">Student Info</th>
                  <th className="p-5 font-bold">Issue Details</th>
                  <th className="p-5 font-bold">Category</th>
                  <th className="p-5 font-bold">Current Status</th>
                  <th className="p-5 font-bold">Update Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr><td colSpan="5" className="p-12 text-center text-gray-500">Loading requests...</td></tr>
                ) : filteredComplaints.length === 0 ? (
                  <tr><td colSpan="5" className="p-12 text-center text-gray-500 text-lg">No complaints found. 🎉</td></tr>
                ) : (
                  filteredComplaints.map((complaint) => (
                    <tr key={complaint._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-5 align-top">
                        <div className="font-bold text-gray-800">{complaint.studentId}</div>
                        <div className="text-xs text-gray-400 mt-1">{new Date(complaint.createdAt).toLocaleDateString()}</div>
                      </td>
                      <td className="p-5 align-top">
                        <div className="font-semibold text-gray-900 mb-1">{complaint.title}</div>
                        <div className="text-sm text-gray-500 max-w-xs line-clamp-2" title={complaint.description}>{complaint.description}</div>
                      </td>
                      <td className="p-5 align-top">
                        <span className="text-sm text-gray-600 font-medium bg-gray-100 px-3 py-1 rounded-md">{complaint.category}</span>
                      </td>
                      <td className="p-5 align-top">{getStatusBadge(complaint.status)}</td>
                      <td className="p-5 align-top w-56">
                        <div className="flex items-center gap-2">
                          <select className="bg-white border border-gray-300 text-gray-700 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 block w-full p-2.5 outline-none cursor-pointer"
                            value={complaint.status} onChange={(e) => handleStatusChange(complaint._id, e.target.value)}>
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                          <button onClick={() => handleDeleteComplaint(complaint._id)}
                            className="p-2.5 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-lg transition-colors border border-red-100 shadow-sm"
                            title="Delete Request">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;